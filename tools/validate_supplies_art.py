"""Check the generated Mira supplies sheets and manifest."""
import json
from pathlib import Path
import numpy as np
from PIL import Image
from pack_supplies_art import ROOT, SPECS, objects


def main():
    manifest = json.loads((ROOT / "assets/supplies/manifest.json").read_text())
    errors = []
    if set(manifest) != set(SPECS):
        errors.append("Manifest does not match delivered sheets")
    for name, (cell, grid, kind) in SPECS.items():
        path = ROOT / "assets/supplies" / f"{name}.png"
        entry = manifest.get(name)
        if not path.exists() or not entry:
            errors.append(f"{name}: missing sheet or manifest entry")
            continue
        cw, ch = cell
        cols, rows = grid
        image = Image.open(path).convert("RGBA")
        if image.size != (cw * cols, ch * rows):
            errors.append(f"{name}: wrong dimensions")
            continue
        if entry["cell"] != cell or entry["grid"] != grid:
            errors.append(f"{name}: wrong manifest grid")
        for field in ("source", "prompt"):
            if not (ROOT / entry[field]).is_file():
                errors.append(f"{name}: missing {field}")
        if kind == "icons":
            source = Image.open(ROOT / entry["source"]).convert("RGBA")
            try:
                objects(source, cols)  # exactly one separated source drawing per cell
            except ValueError as exc:
                errors.append(f"{name}: {exc}")
        if len(entry["frame_bounds"]) != cols * rows:
            errors.append(f"{name}: wrong bounds count")
            continue
        a = np.array(image)
        if not np.isin(a[:, :, 3], [0, 255]).all():
            errors.append(f"{name}: nonbinary alpha")
        for i in range(cols * rows):
            r, c = divmod(i, cols)
            frame = image.crop((c * cw, r * ch, (c + 1) * cw, (r + 1) * ch))
            box = frame.getbbox()
            if box is None:
                errors.append(f"{name}: empty frame {i}")
                continue
            if list(box) != entry["frame_bounds"][i]:
                errors.append(f"{name}: inaccurate frame {i} bounds")
            if kind == "icons":
                if min(box[0], box[1], cw - box[2], ch - box[3]) < 2:
                    errors.append(f"{name}: stray art at frame {i} edge")
                if abs(box[0] + box[2] - cw) > 2 or abs(box[1] + box[3] - ch) > 2:
                    errors.append(f"{name}: frame {i} not centered")
        print(name)
    if errors:
        raise SystemExit("\n".join(errors))
    print(f"Validated {len(SPECS)} supplies sheets.")


if __name__ == "__main__":
    main()
