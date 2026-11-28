"""Pack generated farm art into exact game grids without drawing new artwork."""

from __future__ import annotations

import argparse
import json
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
INCOMING = ROOT / "assets" / "incoming"
OUT = ROOT / "assets" / "farm"

# name: (cell width, cell height, columns, rows, placement)
SPECS = {
    "farm_soil": (64, 64, 4, 1, "tile"),
    "crops": (64, 64, 6, 8, "bottom"),
    "farm_items": (32, 32, 12, 1, "center"),
    "seed_packets": (32, 32, 8, 1, "center"),
    "meals": (32, 32, 8, 1, "center"),
    "coop": (192, 160, 2, 1, "bottom"),
    "nest": (48, 40, 3, 1, "bottom"),
    "feeder": (64, 48, 2, 1, "bottom"),
    "ship_crate": (80, 64, 2, 1, "bottom"),
    "farm_tools": (32, 32, 6, 1, "center"),
    "scarecrow": (64, 112, 2, 1, "bottom"),
    "rain_barrel": (48, 64, 2, 1, "bottom"),
    "farm_sign": (64, 64, 1, 1, "bottom"),
    "crow": (32, 32, 4, 2, "bottom"),
    "fx_farm": (48, 48, 4, 3, "center"),
    "chicken_v2": (32, 32, 4, 6, "bottom"),
    "farm_plot_border": (64, 64, 4, 1, "center"),
}


def pack(name: str) -> dict:
    cw, ch, cols, rows, placement = SPECS[name]
    source = INCOMING / f"farm-{name}.png"
    prompt = INCOMING / f"farm-{name}-prompt.txt"
    raw = Image.open(source).convert("RGBA")
    out = Image.new("RGBA", (cw * cols, ch * rows))
    frames = []
    for row in range(rows):
        for col in range(cols):
            x0, x1 = round(col * raw.width / cols), round((col + 1) * raw.width / cols)
            y0, y1 = round(row * raw.height / rows), round((row + 1) * raw.height / rows)
            data = np.array(raw.crop((x0, y0, x1, y1)))
            mask = data[:, :, 3] >= 160
            data[:, :, 3] = np.where(mask, 255, 0)
            data[~mask, :3] = 0
            frame = Image.fromarray(data, "RGBA")
            box = frame.getbbox()
            if not box:
                raise ValueError(f"{name}: empty source frame {row},{col}")
            frames.append(frame.crop(box))

    if placement == "tile":
        scale = None
    else:
        pad = 2
        scale = min(
            (cw - pad * 2) / max(frame.width for frame in frames),
            (ch - pad * 2) / max(frame.height for frame in frames),
        )
    bounds = []
    for index, frame in enumerate(frames):
        if placement == "tile":
            frame = frame.resize((cw, ch), Image.Resampling.NEAREST)
            x = y = 0
        else:
            size = (max(1, round(frame.width * scale)), max(1, round(frame.height * scale)))
            frame = frame.resize(size, Image.Resampling.NEAREST)
            visible = frame.getbbox()
            x = (cw - (visible[2] - visible[0])) // 2 - visible[0]
            y = (
                (ch - (visible[3] - visible[1])) // 2 - visible[1]
                if placement == "center"
                else ch - 2 - visible[3]
            )
        col, row = index % cols, index // cols
        out.alpha_composite(frame, (col * cw + x, row * ch + y))
        box = frame.getbbox()
        bounds.append([x + box[0], y + box[1], x + box[2], y + box[3]])

    if placement == "tile":
        data = np.array(out)
        for col in range(cols):
            x = col * cw
            tile = data[:, x : x + cw]
            # Extend the generated tile's edge pixels through its ragged transparent rim.
            opaque = np.argwhere(tile[:, :, 3] == 255)
            missing = np.argwhere(tile[:, :, 3] == 0)
            for py, px in missing:
                distance = (opaque[:, 0] - py) ** 2 + (opaque[:, 1] - px) ** 2
                sy, sx = opaque[np.argmin(distance)]
                tile[py, px] = tile[sy, sx]
            # Match opposite edge pixels exactly. The generated texture stays intact elsewhere.
            tile[:, -1] = tile[:, 0]
            tile[-1, :] = tile[0, :]
            data[:, x : x + cw] = tile
        out = Image.fromarray(data, "RGBA")
    OUT.mkdir(parents=True, exist_ok=True)
    out.save(OUT / f"{name}.png", optimize=True)
    return {
        "cell": [cw, ch],
        "grid": [cols, rows],
        "source": source.relative_to(ROOT).as_posix(),
        "frame_bounds": bounds,
        "prompt": prompt.relative_to(ROOT).as_posix(),
        "generator": "image_gen",
    }


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("names", nargs="*", choices=list(SPECS))
    args = parser.parse_args()
    manifest_path = OUT / "manifest.json"
    manifest = json.loads(manifest_path.read_text()) if manifest_path.exists() else {}
    for name in args.names or list(SPECS):
        if not (INCOMING / f"farm-{name}.png").exists():
            if args.names:
                raise FileNotFoundError(name)
            continue
        manifest[name] = pack(name)
        print(name)
    OUT.mkdir(parents=True, exist_ok=True)
    manifest_path.write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
