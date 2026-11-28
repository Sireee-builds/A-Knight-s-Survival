"""Validate every farm art and sound deliverable in FARM-ASSETS.md."""

from __future__ import annotations

import json
from pathlib import Path

import numpy as np
from PIL import Image

from pack_farm_art import ROOT, SPECS

AUDIO = ("hoe", "water", "harvest", "egg", "cluck", "crow", "cook")


def validate() -> None:
    manifest = json.loads((ROOT / "assets/farm/manifest.json").read_text())
    errors = []
    for name, (cw, ch, cols, rows, placement) in SPECS.items():
        path = ROOT / "assets/farm" / f"{name}.png"
        if not path.exists():
            errors.append(f"{name}: missing PNG")
            continue
        entry = manifest.get(name)
        if not entry:
            errors.append(f"{name}: missing manifest entry")
            continue
        if entry["cell"] != [cw, ch] or entry["grid"] != [cols, rows]:
            errors.append(f"{name}: manifest cell or grid differs from brief")
        for key in ("source", "prompt"):
            if not (ROOT / entry[key]).exists():
                errors.append(f"{name}: missing {key}")
        image = Image.open(path).convert("RGBA")
        if image.size != (cw * cols, ch * rows):
            errors.append(f"{name}: dimensions {image.size}")
            continue
        pixels = np.array(image)
        if not np.isin(pixels[:, :, 3], [0, 255]).all():
            errors.append(f"{name}: alpha is not binary")
        if len(entry["frame_bounds"]) != cols * rows:
            errors.append(f"{name}: frame_bounds count")
            continue
        for index in range(cols * rows):
            row, col = divmod(index, cols)
            frame = image.crop((col * cw, row * ch, (col + 1) * cw, (row + 1) * ch))
            box = frame.getbbox()
            if not box:
                errors.append(f"{name}: empty frame {index}")
                continue
            if list(box) != entry["frame_bounds"][index]:
                errors.append(f"{name}: frame {index} bounds disagree with manifest")
            if placement == "bottom" and box[3] != ch - 2:
                errors.append(f"{name}: frame {index} baseline {box[3]}")
            if placement == "center" and abs((box[0] + box[2]) - cw) > 2:
                errors.append(f"{name}: frame {index} off center")
        if placement == "tile":
            for col in range(cols):
                tile = pixels[:, col * cw : (col + 1) * cw]
                if not np.array_equal(tile[:, 0], tile[:, -1]):
                    errors.append(f"{name}: tile {col} horizontal edges differ")
                if not np.array_equal(tile[0], tile[-1]):
                    errors.append(f"{name}: tile {col} vertical edges differ")
                if not (tile[:, :, 3] == 255).all():
                    errors.append(f"{name}: tile {col} has transparent pixels")
        print(f"art: {name}")
    for name in AUDIO:
        path = ROOT / "assets/audio/sfx" / f"{name}.ogg"
        if not path.exists() or path.stat().st_size < 100:
            errors.append(f"{name}: missing or empty OGG")
        elif path.read_bytes()[:4] != b"OggS":
            errors.append(f"{name}: invalid OGG header")
        print(f"audio: {name}")
    if errors:
        raise SystemExit("\n".join(errors))
    print(f"Validated {len(SPECS)} sprite sheets and {len(AUDIO)} sounds.")


if __name__ == "__main__":
    validate()
