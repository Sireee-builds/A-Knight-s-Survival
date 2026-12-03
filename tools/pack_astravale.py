"""Pack Astravale’s chapter and village source artwork."""
import argparse
import csv
import json
from pathlib import Path

import numpy as np
from PIL import Image

import pack_ashenhold as atlas
from pack_pilgrimage import ROOT, RESAMPLE, wrap_floor

DEST = ROOT / "assets" / "astravale"
CHAPTER_31 = {
    "astra_tiles", "pilgrim_gate_astra", "astra_props", "astra2_props", "astra_boards",
    "astra_armillary", "astra_armillary_states", "astra_portal", "astra_aurora",
    "astra_cottage_room", "astra_cottage_furniture", "meteor_tiles", "meteor_props",
    "star_scavenger_walk", "star_scavenger_actions", "star_scavenger_death",
}
REGIONS = ("observatory", "portalruins", "crystalcave", "astraldesert", "buriedarchive",
           "riftguard", "riftroad", "mirrorfold", "astralchamber", "fractured")
FOES = ("lens_guardian", "void_hound", "astral_sentry", "gate_zealot",
        "clockwork_knight", "archive_phantom", "rift_beast", "boss_star_warden", "boss_xytherion")
CAMPAIGN = {
    "astra_lens_states", "trophies_33_40", "items_keys_astra", "map_astral", "fx_astra",
    "portrait_star_warden", "fest_astra_props", "mg_rune_bg", "mg_runes", "mg_rune_fx",
    "mg_rune_lives", "gear_set_starwoven", "food_astra",
}
RESIDENTS = {"cael", "vey", "lysa", "fenric", "elian", "astra_scholar", "astra_starguard"}
PORTRAITS = {f"portrait_{name}" for name in RESIDENTS - {"astra_scholar", "astra_starguard"}}
SUPPLEMENTAL = {
    "bld_astra_home_fenric": (1, 1, 160, 140),
    "bld_astra_home_elian": (1, 1, 160, 138),
    "astra_residence_walls": (4, 1, 128, 128),
    "astra_home_furnishings": (3, 2, 100, 100),
    "astra_terrace_edges": (3, 1, 120, 92),
    "meteor_refugee_shelter": (1, 1, 176, 142),
    "meteor_lens_case": (1, 1, 86, 82),
    "meteor_trail_floor": (1, 1, 128, 128),
    "astra_courtyard_floor": (1, 1, 128, 128),
    "astra_woven_rug": (1, 1, 185, 70),
    "astra_interior_exit": (1, 1, 143, 74),
    "astra_sky_aurora": (1, 1, 1, 1),
    "astra_courtyard_detail_floor": (1, 1, 128, 128),
    "astra_floating_cliffs": (3, 1, 128, 128),
    "astra_stone_stair": (1, 1, 150, 86),
    "observatory_snow_cobble": (1, 1, 128, 128),
    "crystalcave_entrance": (1, 1, 157, 83),
    "riftroad_edge_kit": (3, 1, 120, 110),
    "trophy_arcane_mind": (1, 1, 96, 96),
    "trophy_heart_void": (1, 1, 96, 96),
    "festival_firework_brazier": (1, 1, 100, 77),
}
def pack(name, im, cols, rows, w, h):
    if name == "mg_rune_bg":
        im = im.convert("RGB")
        im.thumbnail((1600, 900), RESAMPLE)
        atlas.save(im, name, lossless=True)
        return [*im.size, 1, 1]
    if name == "astra_sky_aurora":
        im = im.convert("RGBA")
        im.putalpha(im.getchannel("A").point(lambda a: a if a >= 22 else 0))
        im = im.crop(im.getbbox())
        im.thumbnail((2048, 600), RESAMPLE)
        atlas.save(im, name, lossless=True)
        return [*im.size, 1, 1]
    if name == "astra_floating_cliffs":
        im = im.convert("RGBA")
        im.putalpha(im.getchannel("A").point(lambda a: 255 if a >= 155 else 0))
        width, height = 512, 496
        sheet = Image.new("RGBA", (width * 3, height))
        for i in range(3):
            frame = im.crop((round(i*im.width/3), 0, round((i+1)*im.width/3), im.height))
            frame = frame.crop(frame.getbbox())
            frame.thumbnail((width, height), Image.Resampling.NEAREST)
            sheet.paste(frame, (i*width + (width-frame.width)//2, 0))
        atlas.save(sheet, name, lossless=True)
        return [width, height, 3, 1]
    if name == "observatory_snow_cobble":
        im = wrap_floor(im.convert("RGB").resize((768, 768), RESAMPLE))
        atlas.save(im, name+"_floor", lossless=True)
        return [*im.size, 1, 1]
    if name in {"meteor_trail_floor", "astra_courtyard_floor", "astra_courtyard_detail_floor"}:
        size = 1024 if name == "astra_courtyard_detail_floor" else 768
        im = wrap_floor(im.convert("RGB").resize((size, size), RESAMPLE))
        atlas.save(im, name, lossless=True)
        return [*im.size, 1, 1]
    if name == "astra_residence_walls":
        # Preserve the continuous cap and baseboard, trimming only outside the wall band.
        im = im.convert("RGB")
        data = np.asarray(im)
        active = np.flatnonzero((data.max(axis=2) > 28).mean(axis=1) > .6)
        if not len(active):
            raise ValueError("No wall artwork found")
        im = im.crop((0, int(active[0]), im.width, int(active[-1]) + 1))
        out = Image.new("RGB", (256 * cols, 256))
        for i in range(cols):
            left, right = round(im.width*i/cols), round(im.width*(i+1)/cols)
            out.paste(im.crop((left+4, 0, right-4, im.height)).resize((256, 256), RESAMPLE), (i*256, 0))
        atlas.save(out, name, lossless=True)
        return [256, 256, cols, 1]
    if name == "astra_cottage_room":
        return atlas.tiles(im, name, cols)
    if name in SUPPLEMENTAL:
        im = im.convert("RGBA")
        im.putalpha(im.getchannel("A").point(lambda a: 255 if a >= 155 else 0))
    if name.endswith("_tiles") and name.removesuffix("_tiles") in REGIONS:
        spec = atlas.tiles(im, name, cols, wrap_terrain=True)
        with Image.open(DEST / f"{name}.webp") as sheet:
            slate = sheet.crop((256, 0, 512, 256))
            floor = atlas.quilt(slate, 640, sum(map(ord, name)))
        atlas.save(wrap_floor(floor), name.replace("_tiles", "_trail_floor"), lossless=True)
        return spec
    return atlas.pack(im, name, cols, rows, w, h, lossless=True, wrap_terrain=True)

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path)
    args = parser.parse_args()
    atlas.DEST = DEST
    DEST.mkdir(parents=True, exist_ok=True)
    jobs = []
    with (args.source / "P4-ASSET-CHECKLIST.csv").open(encoding="utf-8-sig") as data:
        for row in csv.DictReader(data):
            name = Path(row["Filename"]).stem
            region = any(name in (f"{prefix}_tiles", f"{prefix}_props") for prefix in REGIONS)
            foe = any(name.startswith(prefix+"_") for prefix in FOES)
            if region or foe or name in CAMPAIGN or name.startswith("bld_astra_") or name in CHAPTER_31 or name in PORTRAITS or name.removeprefix("npc_") in RESIDENTS:
                jobs.append((name, args.source / row["PNG"], *json.loads(row["Intended grid"]), *json.loads(row["Logical cell"])))
    for name, spec in SUPPLEMENTAL.items():
        jobs.append((name, args.source / "Integration Art" / f"{name}.png", *spec))
    result = {}
    for name, filename, *spec in jobs:
        with Image.open(filename) as im:
            result[name] = pack(name, im, *spec)
    (DEST / "manifest.json").write_text(json.dumps(result, indent=2) + "\n", encoding="utf-8")
    (ROOT / "js/astra_assets.js").write_text(
        "/* Generated by tools/pack_astravale.py. */\nconst ASTRA_ASSETS=" + json.dumps(result, separators=(",", ":")) + ";\n",
        encoding="utf-8",
    )
    print(f"Packed {len(result)} Astravale sheets")

if __name__ == "__main__":
    main()
