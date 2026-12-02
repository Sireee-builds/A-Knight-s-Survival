"""Pack fire loops and separate the moving flame from the shipped fixtures."""
import argparse
import json
from pathlib import Path

import numpy as np
from PIL import Image
from pack_pilgrimage import DEST, RESAMPLE, sprites


def patch_flame(data, bounds, color, power, soot=None):
    x0, y0, x1, y1 = bounds
    region = data[y0:y1, x0:x1]
    rgb = region[..., :3].astype(np.float32)
    r, g, b = rgb.transpose(2, 0, 1)
    if color == "teal":
        weight = np.clip((np.minimum(g,b)-r-6)/38, 0, 1)
    else:
        weight = np.clip((np.minimum(r*.88,g)-b-14)/52, 0, 1)
    weight *= np.clip((rgb.max(axis=2)-80)/100, 0, 1)
    yy, xx = np.mgrid[:y1-y0, :x1-x0]
    edge = np.minimum.reduce((xx, yy, x1-x0-1-xx, y1-y0-1-yy))
    blend = (weight*np.clip(edge/2, 0, 1)*power)[..., None]
    replacement = 0 if soot is None else np.array(soot)
    region[..., :3] = np.rint(rgb*(1-blend)+replacement*blend).astype(np.uint8)


def pack_fixtures():
    # These slots correspond to fireFixtures in pilgrimage_art.js.
    configs = [
        ("ch6_echo_props", 6, 65, [((55,64,125,94),"teal",1,[49,45,41])]),
        ("ch10_gate_props", 5, 80, [((88,79,176,122),"amber",1,[63,38,22])]),
        ("ch8_waystation_props", 6, 0, [((68,76,110,133),"amber",.62,None)]),
        ("ch8_waystation_props", 7, 0, [((49,87,71,107),"teal",.8,None),((108,87,132,107),"teal",.8,None)]),
        ("ch7_crypt_props", 5, 0, [((35,68,57,104),"amber",.8,None),((120,68,142,105),"amber",.8,None)]),
    ]
    configs.extend(("ch7_great_bell", i, 0, [((45,167,69,190),"teal",.8,None),((187,167,213,190),"teal",.8,None)])
                   for i in range(4))
    configs.extend(("first_gate", i, 0, [((30,142,64,174),"teal",.8,None),((196,142,225,174),"teal",.8,None)])
                   for i in range(4))
    configs.append(("ch7_crypt_props", 2, 0, [((74,104,101,137),"amber",.78,None)]))
    size, cols, rows = 256, 5, 3
    out = Image.new("RGBA", (cols*size, rows*size))
    for i, (name, frame, cutoff, patches) in enumerate(configs):
        with Image.open(DEST / f"{name}.webp") as image:
            s = image.height
            data = np.array(image.crop((frame*s,0,(frame+1)*s,s)).convert("RGBA"))
        # The fixed fixture has no pixels above the back rim.
        data[:cutoff,:,3] = 0
        for patch in patches:
            patch_flame(data, *patch)
        tile = Image.fromarray(data).resize((size,size), RESAMPLE)
        out.paste(tile, (i%cols*size, i//cols*size))
    out.save(DEST / "flame_fixtures.webp", format="WEBP", lossless=True, method=4)
    return [size, cols, rows]


def pack_cycles(source):
    cols, rows, size = 6, 2, 128
    with Image.open(source) as image:
        frames = sprites(image.convert("RGBA"), cols, rows)
    out = Image.new("RGBA", (cols*size, rows*size))
    for r in range(rows):
        strip = frames[r*cols:(r+1)*cols]
        # Keep the frame-to-frame changes and align all roots to one baseline.
        scale = min(106/max(f.height for f in strip),107/max(f.width for f in strip))
        for c, frame in enumerate(strip):
            w,h = round(frame.width*scale),round(frame.height*scale)
            out.paste(frame.resize((w,h), RESAMPLE), (c*size+(size-w)//2,r*size+size-6-h))
    out.save(DEST / "flame_cycles.webp", format="WEBP", lossless=True, method=4)
    return [size, cols, rows]


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path, help="transparent six-column, two-row flame strip")
    args = parser.parse_args()
    manifest_path = DEST/"manifest.json"
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    manifest["flame_cycles"] = pack_cycles(args.source)
    manifest["flame_fixtures"] = pack_fixtures()
    manifest_path.write_text(json.dumps(manifest, indent=2)+"\n", encoding="utf-8")
