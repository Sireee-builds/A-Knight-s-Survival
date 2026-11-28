"""Validate every farm art and sound deliverable in FARM-ASSETS.md."""

from __future__ import annotations

import json
from pathlib import Path

import numpy as np
from PIL import Image

from pack_farm_art import OBJECT_SHEETS, ROOT, SPECS, _labels

AUDIO = ("hoe", "water", "harvest", "egg", "cluck", "crow", "cook")
SINGLE_OBJECT = {"farm_sign", "farm_plot_border"}   # cells that must hold exactly one object


def _pieces(frame: np.ndarray) -> list[int]:
    """Sizes of the separate pieces in a frame, largest first (2 px cracks inside one object are ignored)."""
    lab, count = _labels(frame[:, :, 3] > 0)
    return sorted((int((lab == i).sum()) for i in range(1, count + 1)), reverse=True)


def _brightness(a: np.ndarray) -> float:
    return float((0.299 * a[..., 0] + 0.587 * a[..., 1] + 0.114 * a[..., 2]).mean())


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
            if name in OBJECT_SHEETS:
                sizes = _pieces(np.array(frame))
                stray = [s for s in sizes[1:] if s < sizes[0] * 0.08]
                if stray:
                    errors.append(f"{name}: frame {index} has {len(stray)} stray piece(s) of {stray} px")
                if name in SINGLE_OBJECT and len([s for s in sizes if s >= sizes[0] * 0.15]) > 1:
                    errors.append(f"{name}: frame {index} holds more than one object")
        if placement == "tile":
            for col in range(cols):
                tile = pixels[:, col * cw : (col + 1) * cw]
                rgb = tile[:, :, :3].astype(float)
                if not (tile[:, :, 3] == 255).all():
                    errors.append(f"{name}: tile {col} has transparent pixels")
                # it repeats without a seam: crossing the wrap-around edge changes colour no more than a normal step
                normal_x = np.abs(rgb[:, 1:] - rgb[:, :-1]).mean()
                normal_y = np.abs(rgb[1:] - rgb[:-1]).mean()
                if np.abs(rgb[:, 0] - rgb[:, -1]).mean() > normal_x * 1.6 + 4:
                    errors.append(f"{name}: tile {col} shows a seam between its left and right edges")
                if np.abs(rgb[0] - rgb[-1]).mean() > normal_y * 1.6 + 4:
                    errors.append(f"{name}: tile {col} shows a seam between its top and bottom edges")
                # no darker (or lighter) rim: the outer 3 px look like the middle
                rim = np.concatenate([rgb[:3].reshape(-1, 3), rgb[-3:].reshape(-1, 3), rgb[:, :3].reshape(-1, 3), rgb[:, -3:].reshape(-1, 3)])
                centre = _brightness(rgb[8:-8, 8:-8])
                if abs(_brightness(rim) - centre) > centre * 0.2:
                    errors.append(f"{name}: tile {col} has a rim ({_brightness(rim):.0f} vs centre {centre:.0f})")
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
