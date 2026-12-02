"""Prepare Reedhaven terrain and sprite atlases from the local P3 art pack."""

import argparse
import csv
import json
from pathlib import Path

from PIL import Image

import pack_ashenhold as atlas
from pack_pilgrimage import ROOT, RESAMPLE, quilt, wrap_floor

DEST = ROOT / "assets/reedhaven"
TERRAIN = {"reed_water", "reed_water_edge", "reed_cottage_room"}
SETPIECES = {
    "sanctuary_mosaic": (320, 205), "reed_cargo_hoist": (192, 169), "reed_boardwalk_planter": (186, 108),
    "reed_fish_market_stall": (196, 194), "reed_heron_roost": (104, 188), "reed_interior_exit": (188, 136),
    "reed_platform_tree": (190, 208), "reed_village_lamp": (110, 252), "reed_plaza_bench": (168, 84),
    "reed_village_ferry": (256, 80), "reed_fishing_station": (112, 116), "reed_wayfinding_post": (78, 132),
    "reed_ferry_gangway": (96, 116),
}
COAST_DETAIL = {"reed_props": 2, "reed2_props": 2, "reed_dock_states": 1.5, "mangrove_props": 2}
HOMES = ("tavin", "selka", "nerel", "anwen")
SURFACES = ("reed_boardwalk_surface", "reed_plaza_surface", "reed_lagoon_surface")
WALLS = ("reed_wall_residence", "reed_wall_services", "reed_wall_hall")


def pack_cell(image, name, cols, rows, width, height):
    if name in SURFACES:
        size = 448
        clip = round(image.width * .035)
        sampled = image.convert("RGB").crop((clip, clip, image.width - clip, image.height - clip))
        packed = quilt(sampled, size, sum(map(ord, name)))
        atlas.save(wrap_floor(packed), name)
        return [*packed.size, 1, 1]
    if name == "reed_pier_fascia":
        image = image.convert("RGBA")
        bbox = image.getchannel("A").point(lambda alpha: 255 if alpha >= 128 else 0).getbbox()
        if not bbox:
            raise ValueError("The pier fascia has no opaque art")
        left, top, right, bottom = bbox
        trim = round((right - left) * .006)
        fascia = image.crop((left + trim, top, right - trim, bottom))
        fascia.thumbnail((864, 256), RESAMPLE)
        atlas.save(fascia, name, lossless=True)
        return [*fascia.size, 1, 1]
    if name in SETPIECES and name != "sanctuary_mosaic":
        image = image.convert("RGBA")
        image.putalpha(image.getchannel("A").point(lambda alpha: 255 if alpha >= 156 else 0))
        return atlas.pack(image, name, cols, rows, width, height, lossless=True)
    if name in COAST_DETAIL:
        scale = COAST_DETAIL[name]
        return atlas.pack(image, name, cols, rows, round(width * scale), round(height * scale), lossless=True)
    if name not in TERRAIN and name not in WALLS:
        return atlas.pack(image, name, cols, rows, width, height, wrap_terrain=name.endswith('_tiles'))
    if image.mode == "RGBA" and image.getchannel("A").getextrema()[0] < 255:
        cells = atlas.sprites(image, cols, rows)
    else:
        cells = []
        for index in range(cols):
            left, right = (round(image.width * x / cols) for x in (index, index + 1))
            mx, my = round((right - left) * .04), round(image.height * .05)
            cells.append(image.crop((left + mx, my, right - mx, image.height - my)))
    size = 256
    out = Image.new("RGB", (size * cols, size), "#17363a")
    for i, cell in enumerate(cells):
        out.paste(cell.convert("RGB").resize((size, size), RESAMPLE), (i * size, 0))
    atlas.save(out, name, lossless=name == "reed_water")
    return [size, size, cols, 1]


def load_jobs(source):
    with (source / "P3-ASSET-CHECKLIST.csv").open(encoding="utf-8-sig") as file:
        for entry in csv.DictReader(file):
            yield (Path(entry["Filename"]).stem, source / entry["PNG"],
                   *json.loads(entry["Intended grid"]), *json.loads(entry["Logical cell"]))
    fascia = source / "Integration Art" / "reed_pier_fascia.png"
    yield fascia.stem, fascia, 1, 1, 384, 64
    for name, (width, height) in SETPIECES.items():
        art = source / "Integration Art" / f"{name}.png"
        if art.is_file():
            yield name, art, 1, 1, width, height
    for home in HOMES:
        name = f"bld_reed_home_{home}"
        yield name, source / "Integration Art" / f"{name}.png", 1, 1, 160, 144
    for name in (*SURFACES, *WALLS, "reed_rug_tide"):
        yield name, source / "Integration Art" / f"{name}.png", 3 if name in WALLS else 1, 1, 128, 88 if name=="reed_rug_tide" else 128


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path)
    parser.add_argument("--only", nargs="+")
    args = parser.parse_args()
    source = args.source
    atlas.DEST = DEST
    DEST.mkdir(parents=True, exist_ok=True)
    manifest_path = DEST / "manifest.json"
    manifest = json.loads(manifest_path.read_text(encoding="utf-8")) if args.only and manifest_path.is_file() else {}
    jobs = list(load_jobs(source))
    if args.only:
        jobs = [job for job in jobs if job[0] in args.only]
        if len(jobs) != len(set(args.only)):
            raise ValueError("Unknown Reedhaven appearance asset")
    for name, path, cols, rows, width, height in jobs:
        try:
            with Image.open(path) as image:
                manifest[name] = pack_cell(image, name, cols, rows, width, height)
        except Exception as error:
            raise RuntimeError(f"Failed to pack {name}: {error}") from error
    manifest_path.write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
    (ROOT / "js/reed_assets.js").write_text(
        "/* Generated by tools/pack_reedhaven.py. */\nconst REED_ASSETS=" +
        json.dumps(manifest, separators=(",", ":")) + ";\n", encoding="utf-8")
    print(f"Packed {len(manifest)} Reedhaven source sheets.")


if __name__ == "__main__":
    main()
