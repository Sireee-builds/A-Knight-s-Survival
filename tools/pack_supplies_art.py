"""Pack generated Mira supplies artwork into exact game sprites."""
from pathlib import Path
import argparse
import json
import numpy as np
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
INCOMING = ROOT / "assets/incoming"
OUT = ROOT / "assets/supplies"
SPECS = {
    # High-resolution cells, downscaled smoothly from the generated originals: the game shows these icons at 44-80 px,
    # so a 48 px cell looked blocky. The game scales them down in the browser (image-rendering: auto).
    "mira_supplies": ([128, 128], [10, 1], "icons"),
    "mira_shop_backdrop": ([600, 800], [1, 1], "backdrop"),
    "chapter_badges": ([64, 64], [5, 1], "icons"),
}


def objects(raw, count):
    """Find separated drawings from alpha projection, avoiding equal sheet slices."""
    alpha = np.asarray(raw.getchannel("A"))
    active = np.any(alpha >= 160, axis=0)
    edges = np.diff(np.r_[False, active, False].astype(int))
    spans = [(int(a), int(b)) for a, b in zip(np.flatnonzero(edges == 1), np.flatnonzero(edges == -1))]
    merged = []
    max_gap = max(3, raw.width // (count * 20))
    for a, b in spans:
        if merged and a - merged[-1][1] <= max_gap:
            merged[-1] = (merged[-1][0], b)
        else:
            merged.append((a, b))
    if len(merged) != count:
        raise ValueError(f"Expected {count} distinct drawings, found {len(merged)}: {merged}")
    frames = []
    for a, b in merged:
        frame = raw.crop((a, 0, b, raw.height))
        data = np.array(frame)
        keep = data[:, :, 3] >= 160
        data[:, :, 3] = np.where(keep, 255, 0)
        data[~keep, :3] = 0
        frame = Image.fromarray(data, "RGBA")
        box = frame.getbbox()
        if not box:
            raise ValueError("Empty icon")
        frames.append(frame.crop(box))
    return frames


def pack(name):
    (cw, ch), (cols, rows), kind = SPECS[name]
    source = INCOMING / f"supplies-{name}.png"
    prompt = INCOMING / f"supplies-{name}-prompt.txt"
    raw = Image.open(source).convert("RGBA")
    if kind == "icons":
        frames = objects(raw, cols)
    else:
        box = raw.getbbox()
        frames = [raw.crop(box)]
    out = Image.new("RGBA", (cw * cols, ch * rows))
    bounds = []
    scale = None if kind == "backdrop" else min(
        (cw - (4 if kind == "icons" else 0)) / max(f.width for f in frames),
        (ch - (4 if kind == "icons" else 0)) / max(f.height for f in frames),
    )
    for i, frame in enumerate(frames):
        if kind == "backdrop":
            frame = ImageOps.fit(frame, (cw, ch), Image.Resampling.LANCZOS)
        else:
            frame = frame.resize((max(1, round(frame.width * scale)), max(1, round(frame.height * scale))), Image.Resampling.LANCZOS)
        data = np.array(frame)
        mask = data[:, :, 3] >= 128
        data[:, :, 3] = np.where(mask, 255, 0)
        data[~mask, :3] = 0
        frame = Image.fromarray(data, "RGBA")
        box = frame.getbbox()
        if not box:
            raise ValueError(f"{name}: empty packed frame {i}")
        x = (cw - (box[2] - box[0])) // 2 - box[0]
        y = (ch - (box[3] - box[1])) // 2 - box[1]
        out.alpha_composite(frame, ((i % cols) * cw + x, (i // cols) * ch + y))
        bounds.append([x + box[0], y + box[1], x + box[2], y + box[3]])
    OUT.mkdir(parents=True, exist_ok=True)
    out.save(OUT / f"{name}.png", optimize=True)
    return {"cell": [cw, ch], "grid": [cols, rows], "source": source.relative_to(ROOT).as_posix(),
            "frame_bounds": bounds, "prompt": prompt.relative_to(ROOT).as_posix(), "generator": "image_gen"}


def main():
    p = argparse.ArgumentParser()
    p.add_argument("names", nargs="*", choices=list(SPECS))
    args = p.parse_args()
    path = OUT / "manifest.json"
    manifest = {k: v for k, v in json.loads(path.read_text()).items() if k in SPECS} if path.exists() else {}
    for name in args.names or SPECS:
        manifest[name] = pack(name)
        print(name)
    path.write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
