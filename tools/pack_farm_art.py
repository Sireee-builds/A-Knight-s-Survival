"""Pack generated farm art into exact game grids without drawing new artwork."""

from __future__ import annotations

import argparse
import json
from collections import deque
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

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


# Sheets whose generated objects don't sit on an even grid. These are cut by finding each drawn object
# instead of slicing the source into equal parts. Equal slicing put pieces of neighbouring plants into
# the wrong frame and clipped the tops of tall ones.
OBJECT_SHEETS = {"crops", "farm_sign", "farm_plot_border"}
# Sources laid out differently from the target grid: (columns, rows, which found objects to keep).
# The sign was generated as four near-identical copies; the first one is kept.
SOURCE_LAYOUT = {"farm_sign": (2, 2, [0])}
# How far in from each generated soil tile's ragged, dark-outlined edge to cut (share of the tile).
SOIL_INSET = 0.1    # the dark outline is about 2% deep; furrows also round off near the sides, so cut well inside
SEAM = 14  # soil: pixels blended across each wrap-around edge so the tile repeats without a seam


def _labels(mask: np.ndarray) -> tuple[np.ndarray, int]:
    """8-connected component labels of a boolean mask."""
    lab = np.zeros(mask.shape, np.int32)
    h, w = mask.shape
    count = 0
    for y, x in zip(*np.nonzero(mask)):
        if lab[y, x]:
            continue
        count += 1
        lab[y, x] = count
        queue = deque([(y, x)])
        while queue:
            cy, cx = queue.popleft()
            for ny in (cy - 1, cy, cy + 1):
                for nx in (cx - 1, cx, cx + 1):
                    if 0 <= ny < h and 0 <= nx < w and mask[ny, nx] and not lab[ny, nx]:
                        lab[ny, nx] = count
                        queue.append((ny, nx))
    return lab, count


def _object_frames(name: str, raw: Image.Image, cols: int, rows: int) -> list[Image.Image]:
    """Cut each drawn object out of the source and give it to the cell its centre falls in."""
    scols, srows, keep = SOURCE_LAYOUT.get(name, (cols, rows, None))
    data = np.array(raw)
    alpha = data[:, :, 3] >= 160
    # Close a 1-2 px crack inside an object, then find the separate pieces.
    grown = Image.fromarray((alpha * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(5))
    half = np.array(grown.resize((raw.width // 2, raw.height // 2), Image.Resampling.NEAREST)) > 0
    lab, count = _labels(half)
    ys, xs = np.nonzero(lab)
    pieces = []
    for group in range(1, count + 1):
        sel = lab[ys, xs] == group
        gy, gx = ys[sel], xs[sel]
        pieces.append((group, int(sel.sum()), gy.mean() * 2, gx.mean() * 2, gy.min() * 2, gy.max() * 2, gx.min() * 2, gx.max() * 2))
    big = max(p[1] for p in pieces)
    cell_of = {}
    # Whole objects go to the cell their centre falls in...
    anchors = [p for p in pieces if p[1] >= big * 0.08]
    for g, _, cy, cx, *_ in anchors:
        col = min(scols - 1, int(cx / (raw.width / scols)))
        row = min(srows - 1, int(cy / (raw.height / srows)))
        cell_of[g] = row * scols + col
    # ...and each small loose piece (a leaf, a petal, a speck) joins the whole object nearest to it.
    for g, _, cy, cx, *_ in (p for p in pieces if p[1] < big * 0.08):
        def gap(a):
            _, _, _, _, y0, y1, x0, x1 = a
            return max(0, y0 - cy, cy - y1) ** 2 + max(0, x0 - cx, cx - x1) ** 2
        cell_of[g] = cell_of[min(anchors, key=gap)[0]]
    full = lab[np.minimum(np.arange(raw.height) // 2, lab.shape[0] - 1)][:, np.minimum(np.arange(raw.width) // 2, lab.shape[1] - 1)]
    frames = []
    for cell in range(scols * srows):
        groups = [g for g, c in cell_of.items() if c == cell]
        if not groups:
            raise ValueError(f"{name}: no object found for source cell {cell}")
        own = alpha & np.isin(full, groups)
        frame = np.zeros_like(data)
        frame[own] = data[own]
        frame[own, 3] = 255
        image = Image.fromarray(frame, "RGBA")
        frames.append(image.crop(image.getbbox()))
    return [frames[i] for i in keep] if keep else frames


def _soil_tile(raw: Image.Image, col: int, cols: int, cw: int, ch: int) -> Image.Image:
    """One soil tile: cut inside the generated tile's dark outline, then make it repeat without a seam."""
    x0, x1 = round(col * raw.width / cols), round((col + 1) * raw.width / cols)
    part = raw.crop((x0, 0, x1, raw.height))
    # the tile's solid area: rows and columns that are mostly opaque (faint pixels around it are ignored)
    solid = np.array(part)[:, :, 3] >= 160
    ys, xs = np.nonzero(solid.mean(1) > 0.5)[0], np.nonzero(solid.mean(0) > 0.5)[0]
    box = (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)
    w, h = box[2] - box[0], box[3] - box[1]
    inner = part.crop((box[0] + round(w * SOIL_INSET), box[1] + round(h * SOIL_INSET),
                       box[2] - round(w * SOIL_INSET), box[3] - round(h * SOIL_INSET)))
    a = np.array(inner.convert("RGB").resize((cw + SEAM, ch + SEAM), Image.Resampling.NEAREST)).astype(float)
    weights = (np.arange(SEAM) + 0.5) / SEAM
    # Each edge band fades into the texture just past the opposite edge, so the wrap-around is continuous.
    v = a[:ch].copy()
    v[:SEAM] = a[:SEAM] * weights[:, None, None] + a[ch:ch + SEAM] * (1 - weights[:, None, None])
    t = v[:, :cw].copy()
    t[:, :SEAM] = v[:, :SEAM] * weights[None, :, None] + v[:, cw:cw + SEAM] * (1 - weights[None, :, None])
    rgba = np.dstack([np.clip(np.round(t), 0, 255).astype(np.uint8), np.full((ch, cw), 255, np.uint8)])
    return Image.fromarray(rgba, "RGBA")


def pack(name: str) -> dict:
    cw, ch, cols, rows, placement = SPECS[name]
    source = INCOMING / f"farm-{name}.png"
    prompt = INCOMING / f"farm-{name}-prompt.txt"
    raw = Image.open(source).convert("RGBA")
    out = Image.new("RGBA", (cw * cols, ch * rows))
    frames = []
    if placement == "tile":
        frames = [_soil_tile(raw, col, cols, cw, ch) for col in range(cols)]
    elif name in OBJECT_SHEETS:
        frames = _object_frames(name, raw, cols, rows)
    else:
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
            x = y = 0   # already cut and sized by _soil_tile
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
