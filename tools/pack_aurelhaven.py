"""Pack Aurelhaven and the White Stair from the local P5 source artwork."""
import argparse
import csv
import json
from pathlib import Path

from PIL import Image

import pack_ashenhold as atlas
from pack_pilgrimage import ROOT, RESAMPLE, quilt, sprites, wrap_floor

DEST = ROOT / "assets" / "aurelhaven"
SUPPLEMENTAL = {
    "bld_aurel_home_iriel": (1, 1, 192, 176),
    "bld_aurel_home_nema": (1, 1, 192, 176),
    "bld_aurel_home_serelle": (1, 1, 192, 176),
    "bld_aurel_home_aris": (1, 1, 192, 176),
    "aurel_workroom_props": (3, 2, 96, 104),
    "aurel_plaza_inlay": (1, 1, 240, 240),
    "whitestair_span_east": (1, 1, 280, 152),
    "whitestair_span_north": (1, 1, 152, 280),
    "aurel_interior_wall": (1, 1, 336, 104),
    "aurel_rug": (1, 1, 170, 73),
    "aurel_interior_threshold": (1, 1, 180, 70),
    "aurel_cliff_face": (1, 1, 544, 128),
    "aurel_railing_front": (1, 1, 114, 59),
    "aurel_railing_side": (1, 1, 58, 145),
    "aurel_side_cliff": (1, 1, 112, 310),
    "aurel_cloud_banks": (3, 1, 200, 96),
    "aurel_distant_islands": (3, 1, 140, 104),
    "aurel_walkway_blue": (1, 1, 192, 192),
    "aurel_banner_wind": (4, 1, 64, 112),
    "aurel_witness_monument": (1, 1, 112, 112),
    "aurel_final_anchor": (1, 1, 128, 144),
    "wingedarchive_floor_base": (1, 1, 288, 288),
    "feathers_floor_base": (1, 1, 288, 288),
    "aurel_cliff_downward_side": (1, 1, 112, 310),
    "aurel_path_ashlar_gold": (1, 1, 192, 192),
    "aurel_path_rail_side": (1, 1, 58, 145),
    "aurel_plaza_dais": (1, 1, 240, 195),
    "aurel_island_foundation": (1, 1, 384, 384),
}
LOOPS = {"aurel_waterfall", "aurel_fountain", "aurel_lamps_states",
         "aurel_garden_states", "aurel_refuge_states", "aurel_banner_wind"}

def pack_terrain(name, image, columns, result):
    image = image.convert("RGBA")
    image = image.crop(image.getchannel("A").point(lambda a: 255 if a > 96 else 0).getbbox())
    size = 224
    sheet = Image.new("RGB", (size * columns, size))
    for i in range(columns):
        left, right = round(i * image.width / columns), round((i + 1) * image.width / columns)
        source = image.crop((left + 5, 5, right - 5, image.height - 5)).convert("RGB")
        sheet.paste(source.resize((size, size), RESAMPLE), (i * size, 0))
        if i == 0 or (i in (1, 2) and name not in {"aurel_tiles", "whitestair_tiles", "aurel_cottage_room"}) or (name == "aurel_tiles" and i == 2):
            key = name.removesuffix("_tiles").removesuffix("_room") + "_floor_" + str(i)
            floor = wrap_floor(quilt(source, 576, 81 + i))
            atlas.save(floor, key, lossless=True)
            result[key] = [*floor.size, 1, 1]
    atlas.save(sheet, name, lossless=True)
    result[name] = [size, size, columns, 1]

def pack_alpha(name, image, columns, rows, w, h):
    image = atlas.transparent(image)
    alpha = image.getchannel("A")
    cutoff = 48 if name in ("aurel_clouds", "aurel_cloud_banks", "fx_aurel") else 118
    if name == "aurel_distant_islands":
        # The source has an almost opaque white matte surrounding the solid islands.
        cutoff = 226
    image.putalpha(alpha.point(lambda a: a if a >= cutoff else 0))
    if name in ('whitestair_span_east', 'whitestair_span_north', 'aurel_interior_wall', 'aurel_interior_threshold', 'aurel_cliff_face', 'aurel_railing_front', 'aurel_railing_side', 'aurel_side_cliff', 'aurel_path_rail_side', 'aurel_cliff_downward_side', 'aurel_plaza_dais'):
        bounds=image.getchannel('A').getbbox()
        frame=image.crop(bounds)
        if name=='aurel_interior_wall':
            frame=frame.crop((round(frame.width*.025), round(frame.height*.07), round(frame.width*.975), round(frame.height*.94)))
        frame.thumbnail((w*2, h*2), RESAMPLE)
        atlas.save(frame, name, lossless=True)
        return [*frame.size, 1, 1]
    if name not in LOOPS:
        return atlas.pack(image, name, columns, rows, w, h, lossless=True)

    # Retain relative positions in each cell so lights and stonework share a fixed anchor.
    frames = sprites(image, columns, rows)
    width, height = w * 2, h * 2
    out = Image.new("RGBA", (width * columns, height * rows))
    scale = min((width-10) / max(f.width for f in frames), (height-10) / max(f.height for f in frames))
    for i, frame in enumerate(frames):
        scaled = frame.resize((round(frame.width*scale), round(frame.height*scale)), RESAMPLE)
        out.paste(scaled, (i*width + (width-scaled.width)//2, height-scaled.height-4))
    atlas.save(out, name, lossless=True)
    return [width, height, columns, rows]

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path)
    parser.add_argument("--generated", type=Path)
    parser.add_argument("--only", nargs="+", help="Refresh selected entries in an existing packed set.")
    args = parser.parse_args()
    atlas.DEST = DEST
    DEST.mkdir(parents=True, exist_ok=True)
    jobs = []
    with (args.source / "P5-ASSET-CHECKLIST.csv").open(encoding="utf-8-sig") as f:
        for row in csv.DictReader(f):
            name = Path(row["Filename"]).stem
            jobs.append((name, args.source / row["PNG"], *json.loads(row["Intended grid"]), *json.loads(row["Logical cell"])))
    trophy_source = args.source.parent / "P1" / "05-trophies"
    for name in ("trophies_49_56", "trophies_73_80"):
        source = trophy_source / (name + ".png")
        if not source.is_file():
            source = args.source.parent / "P3" / "05-trophies" / source.name
        jobs.append((name, source, 8, 1, 64, 64))
    if args.generated:
        for name, spec in SUPPLEMENTAL.items():
            source = args.generated / (name + ".png")
            if name == "aurel_island_foundation" and not source.is_file():
                source = args.generated / "aurel_cliff_downward_side.png"
            if source.is_file():
                jobs.append((name, source, *spec))
    manifest = DEST / "manifest.json"
    result = json.loads(manifest.read_text(encoding="utf-8")) if args.only else {}
    if args.only:
        jobs = [job for job in jobs if job[0] in args.only]
        if len(jobs) != len(set(args.only)):
            raise ValueError("Unknown or missing name in --only")
    for name, path, cols, rows, width, height in jobs:
        with Image.open(path) as image:
            if name.endswith("_tiles") or name == "aurel_cottage_room":
                pack_terrain(name, image, cols, result)
            elif name == "mg_archery_bg":
                frame = image.convert("RGB")
                frame.thumbnail((1440, 810), RESAMPLE)
                atlas.save(frame, name)
                result[name] = [*frame.size, 1, 1]
            elif name in {"aurel_walkway_blue", "aurel_path_ashlar_gold", "wingedarchive_floor_base", "feathers_floor_base", "aurel_island_foundation"}:
                if name == "aurel_island_foundation" and path.stem != name:
                    # Reuse only the continuous rock interior. The source's rim and contour stay out of the repeating material.
                    alpha = image.convert("RGBA").getchannel("A")
                    left, top, right, bottom = alpha.point(lambda a: 255 if a > 180 else 0).getbbox()
                    w, h = right-left, bottom-top
                    image = image.crop((round(left+w*.18), round(top+h*.27), round(left+w*.70), round(top+h*.59)))
                floor = wrap_floor(image.convert("RGB").resize((width*2, width*2), RESAMPLE))
                atlas.save(floor, name, lossless=True)
                result[name] = [*floor.size, 1, 1]
            else:
                result[name] = pack_alpha(name, image, cols, rows, width, height)
    (DEST / "manifest.json").write_text(json.dumps(result, indent=2) + "\n", encoding="utf-8")
    (ROOT / "js/aurel_assets.js").write_text(
        "/* Generated by tools/pack_aurelhaven.py. */\nconst AUREL_ASSETS=" +
        json.dumps(result, separators=(",", ":")) + ";\n", encoding="utf-8",
    )
    print(f"Packed {len(result)} Aurelhaven images")

if __name__ == "__main__":
    main()
