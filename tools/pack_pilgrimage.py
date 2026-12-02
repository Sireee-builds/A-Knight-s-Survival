"""Pack the P1 source sheets used by chapters 6–10 into game atlases."""
import argparse
import csv
import json
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter


ROOT = Path(__file__).resolve().parents[1]
DEST = ROOT / "assets" / "pilgrimage"
MAPS = {"ch6_echo", "ch7_crypt", "ch8_waystation", "ch9_underroad", "ch10_gate"}
PROPS = {"ch7_mirror_rotate", "ch7_great_bell", "ch9_timed_door", "ch9_rune_gate",
         "first_gate", "ward_compass_needle", "items_keys_p1"}
WAYSTATION_GATE = "ch8_waystation_gate"
ROUTE_PROPS = "route_props"
RESAMPLE = Image.Resampling.LANCZOS
DETAIL = 2
MATERIAL_SIZE = 1024
ECHO_WARD_INLAY = "echo_ward_inlay"
WAYSTATION_FOOTPRINTS = "waystation_footprints"


def source_tile(image, index):
    """Trim only the dividers at the edges of an original source cell."""
    width, height = image.size
    left, right = round(index*width/5), round((index+1)*width/5)
    pad_x, pad_y = round((right-left)*.035), round(height*.035)
    return image.crop((left+pad_x, pad_y, right-pad_x, height-pad_y))


def cuts(ink, count):
    """Find the transparent gutter near each nominal frame boundary."""
    size = len(ink)
    step = size / count
    out = [0]
    for i in range(1, count):
        center = int(step * i)
        band = range(int(center - .23 * step), int(center + .23 * step) + 1)
        out.append(min(band, key=lambda x: (ink[max(0, x-2):x+3].sum(), abs(x-center))))
    return out + [size]


def sprites(image, cols, rows):
    alpha = np.asarray(image.getchannel("A"))
    bounds = cuts((alpha > 32).sum(axis=1), rows)
    result = []
    for y0, y1 in zip(bounds, bounds[1:]):
        columns = cuts((alpha[y0:y1] > 32).sum(axis=0), cols)
        for x0, x1 in zip(columns, columns[1:]):
            frame = image.crop((x0, y0, x1, y1))
            box = frame.getchannel("A").point(lambda a: 255 if a > 12 else 0).getbbox()
            if box is None:
                raise ValueError("Empty art frame")
            result.append(frame.crop(box))
    return result


def pack_tiles(image, name):
    size = 320
    out = Image.new("RGBA", (size * 6, size))
    # Keep the center of each square and discard generation dividers and the soft border.
    for i, source in enumerate((0, 1, 2, 3, 4, 4)):
        frame = source_tile(image, source).resize((size, size), RESAMPLE)
        if i in (0, 5):
            frame = ImageEnhance.Color(frame).enhance(.55 if name.startswith("ch6") else .76)
        if i in (1, 2, 5):
            y, x = np.mgrid[:size, :size]
            distance = np.minimum.reduce([x, y, size-1-x, size-1-y])
            opacity = np.clip(distance / (size*.14), 0, 1)
            opacity = opacity * opacity * (3 - 2 * opacity)
            frame.putalpha(Image.fromarray((opacity*255).astype("uint8")))
        out.paste(frame, (i*size, 0))
    save_terrain(out, name)
    return [size, 6, 1]


def pack_echo_ward_inlay():
    """Separate the colored engraving from its original backing slab."""
    with Image.open(DEST / "ch6_echo_tiles.webp") as tiles:
        size = tiles.height
        tile = np.array(tiles.crop((2*size, 0, 3*size, size)).convert("RGBA"))
    red, green, blue = tile[..., :3].astype(np.float32).transpose(2, 0, 1)
    teal = np.clip((green-red-12)/30, 0, 1)*np.clip((blue-red-4)/23, 0, 1)
    gold = np.clip((red-blue-13)/37, 0, 1)*np.clip((red-108)/40, 0, 1)
    y, x = np.indices((size, size), dtype=np.float32)
    x, y = x/size-.5, y/size-.5
    edge = np.clip((.47-np.maximum(np.abs(x), np.abs(y)))/.065, 0, 1)
    stone = np.clip(1-np.hypot(x, y)/.49, 0, 1)*.19
    opacity = edge*(stone+np.maximum(teal*.84, gold*.73)*(1-stone))
    tile[..., 3] = np.rint(tile[..., 3]*opacity).astype(np.uint8)
    Image.fromarray(tile).save(DEST / f"{ECHO_WARD_INLAY}.webp", lossless=True, method=4)
    return [size, 1, 1]


def pack_waystation_footprints():
    """Keep the original boot impressions and clear the surrounding soil artwork."""
    with Image.open(DEST / "ch8_waystation_tiles.webp") as tiles:
        size = tiles.height
        tile = np.array(tiles.crop((2*size, 0, 3*size, size)).convert("RGBA"))
    mask = Image.new("L", (size, size))
    draw = ImageDraw.Draw(mask)
    draw.polygon([(115,92),(117,78),(123,72),(122,59),(135,39),(151,27),
                  (166,24),(181,35),(184,49),(176,65),(158,82),(149,86),
                  (150,101),(142,108),(124,106)], fill=255)
    draw.polygon([(169,186),(173,171),(169,159),(170,137),(181,123),(196,119),
                  (209,127),(217,145),(218,164),(208,178),(204,196),
                  (194,206),(178,207),(170,200)], fill=255)
    opacity = np.asarray(mask.filter(ImageFilter.GaussianBlur(.9))) / 255
    luminance = tile[..., :3].mean(axis=2)
    tile[..., 3] = np.rint(tile[..., 3]*opacity*np.clip((143-luminance)/95, 0, 1)).astype(np.uint8)
    cell = Image.fromarray(tile).crop((75, 17, 267, 209))
    cell.save(DEST / f"{WAYSTATION_FOOTPRINTS}.webp", lossless=True, method=4)
    return [cell.width, 1, 1]


def seam(error):
    """Minimum-error cut across the overlapping edges of two patches."""
    cost = error.copy()
    for y in range(1, len(cost)):
        prev = np.pad(cost[y-1], 1, constant_values=np.inf)
        cost[y] += np.minimum.reduce([prev[:-2], prev[1:-1], prev[2:]])
    x = int(cost[-1].argmin())
    cut = [x]
    for y in range(len(cost)-2, -1, -1):
        start, end = max(0, x-1), min(cost.shape[1], x+2)
        x = start + int(cost[y, start:end].argmin())
        cut.append(x)
    return np.array(cut[::-1])


def quilt(source, size, seed, turn=False):
    """Choose joins on a small grid, then apply them to the original-detail patches."""
    rng = np.random.default_rng(seed)
    sample_size = 104
    source = source.resize((sample_size*DETAIL, sample_size*DETAIL), RESAMPLE)
    detail = np.asarray(source, dtype=np.uint8)
    source = np.asarray(source.resize((sample_size, sample_size), RESAMPLE), dtype=np.float32)
    patch, overlap = 50, 13
    step = patch-overlap
    dim = ((size-1)//step)*step+patch
    result = np.zeros((dim, dim, 3), np.float32)
    full = np.zeros((dim*DETAIL, dim*DETAIL, 3), np.uint8)
    options, detail_options = [], []
    for _ in range(52):
        y, x = rng.integers(0, source.shape[0]-patch+1, size=2)
        sample = source[y:y+patch, x:x+patch]
        native = detail[y*DETAIL:(y+patch)*DETAIL, x*DETAIL:(x+patch)*DETAIL]
        if turn:
            rotation = int(rng.integers(4))
            sample, native = np.rot90(sample, rotation), np.rot90(native, rotation)
        options.append(sample)
        detail_options.append(native)
    options = np.stack(options)
    iy, ix = np.mgrid[:patch, :patch]
    for y in range(0, dim-patch+1, step):
        for x in range(0, dim-patch+1, step):
            old = result[y:y+patch, x:x+patch]
            mask = ((ix < overlap) & (x > 0)) | ((iy < overlap) & (y > 0))
            errors = ((options[:,mask]-old[mask])**2).sum(axis=(1, 2))
            best = np.argsort(errors)[:9]
            selected = rng.choice(best)
            chosen = options[selected]
            delta = ((old-chosen)**2).mean(axis=2)
            weight = np.ones((patch, patch), dtype=np.float32)
            if x:
                path = seam(delta[:, :overlap])
                weight = np.minimum(weight, np.clip((ix-path[:,None]+1)/2, 0, 1))
            if y:
                path = seam(delta[:overlap, :].T)
                weight = np.minimum(weight, np.clip((iy-path[None,:]+1)/2, 0, 1))
            old[:]=old*(1-weight[:,:,None])+chosen*weight[:,:,None]
            native = full[y*DETAIL:(y+patch)*DETAIL, x*DETAIL:(x+patch)*DETAIL]
            blend = Image.fromarray(weight).resize((patch*DETAIL, patch*DETAIL), Image.Resampling.BILINEAR)
            blend = np.asarray(blend)[:,:,None]
            native[:] = np.rint(native*(1-blend)+detail_options[selected]*blend).astype(np.uint8)
    return Image.fromarray(full[:size*DETAIL,:size*DETAIL])


def save_terrain(image, name, *, quality=95, method=4):
    target = DEST / f"{name}.webp"
    temp = target.with_suffix(".tmp")
    image.save(temp, format="WEBP", quality=quality, method=method)
    temp.replace(target)


def wrap_waystation_floor(image):
    """Join matching stone and moss along a narrow overlap for unmirrored repeats."""
    overlap, margin = 144, 20

    def join(data):
        field = data[:, :-overlap].copy()
        leading = field[:, :overlap].astype(np.float32)
        trailing = data[:, -overlap:].astype(np.float32)
        error = np.mean((leading - trailing)**2, axis=2)
        splice = seam(error[:, margin:-margin]) + margin
        alpha = np.clip((np.arange(overlap) - splice[:, None] + 2) / 4, 0, 1)[..., None]
        field[:, :overlap] = np.rint(leading*alpha + trailing*(1-alpha)).astype(np.uint8)
        return field

    field = join(np.asarray(image))
    field = join(field.transpose(1, 0, 2)).transpose(1, 0, 2)
    return Image.fromarray(field).resize(image.size, RESAMPLE)


def pack_materials(image, name):
    """Build room-sized fields in the order the map renderer samples them."""
    size = MATERIAL_SIZE*DETAIL
    stage = int(name[2:name.index("_")])
    # The Waystation and Underroad use the same field on both sides of the wall.
    sources = (0,) if stage in (8, 9) else (0, 4)
    out = Image.new("RGB", (size * len(sources), size))
    for i, source in enumerate(sources):
        im = source_tile(image, source).convert("RGB")
        if stage==6:
            im = ImageEnhance.Color(im).enhance(.55)
        surface = quilt(im,MATERIAL_SIZE,stage*9+i,turn=i==0 and stage in (6,8,9))
        if stage==8 and i==0:
            surface = wrap_waystation_floor(surface)
        out.paste(surface,(i*size,0))
    save_terrain(out, name, quality=90, method=6)
    return [size, len(sources), 1]


def pack_sprites(image, name, cols, rows):
    frames = sprites(image, cols, rows)
    boss = name.startswith("boss_")
    size = 384 if name == WAYSTATION_GATE else 256 if boss or name == ROUTE_PROPS or any(
        token in name for token in ("door", "gate", "bell")) else 176
    out = Image.new("RGBA", (cols*size, rows*size))
    if boss:
        # Keep a single scale within an animation and reserve space for weapons.
        reference = sorted(frame.height for frame in frames)[len(frames)//2]
        if name.endswith("_death"):
            reference = max(frame.height for frame in frames[:2])
        scale = min(size*.71/reference, (size-14)/max(f.width for f in frames),
                    (size-16)/max(f.height for f in frames))
    prop_variants = name in PROPS or name == WAYSTATION_GATE
    for i, frame in enumerate(frames):
        factor = scale if boss else min((size-12)/frame.width, (size-12)/frame.height)
        if prop_variants:
            factor = min((size-12)/max(f.width for f in frames), (size-12)/max(f.height for f in frames))
        w, h = max(1, round(frame.width*factor)), max(1, round(frame.height*factor))
        frame = frame.resize((w, h), RESAMPLE)
        out.paste(frame, (i%cols*size+(size-w)//2, i//cols*size+size-h-6))
    out.save(DEST / f"{name}.webp", quality=91, method=6, exact=True)
    return [size, cols, rows]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path, help="P1 source art directory with the asset checklist")
    parser.add_argument("--only", nargs="+", help="repack the named sheets")
    parser.add_argument("--waystation-gate", type=Path, help="optional closed/open Waystation source sheet")
    parser.add_argument("--route-props", type=Path, help="optional five regional prop frames")
    args = parser.parse_args()
    src = args.source
    DEST.mkdir(exist_ok=True)
    manifest_path = DEST / "manifest.json"
    previous_manifest = json.loads(manifest_path.read_text(encoding="utf-8")) if manifest_path.exists() else {}
    manifest = previous_manifest.copy() if args.only else {}
    with (src / "P1-ASSET-CHECKLIST.csv").open(encoding="utf-8-sig") as sheet:
        for row in csv.DictReader(sheet):
            name = Path(row["Filename"]).stem
            if args.only and name not in args.only:
                continue
            if not (any(name.startswith(m+"_") for m in MAPS) or name in PROPS or
                    name.startswith("boss_") and not name.endswith("_skill")):
                continue
            image = Image.open(src / row["PNG path"]).convert("RGBA")
            cols, rows = int(row["Columns"]), int(row["Rows"])
            if name.endswith("_tiles"):
                manifest[name] = pack_tiles(image, name)
                materials = name.removesuffix("_tiles") + "_materials"
                manifest[materials] = pack_materials(image, materials)
                if name == "ch6_echo_tiles":
                    manifest[ECHO_WARD_INLAY] = pack_echo_ward_inlay()
                elif name == "ch8_waystation_tiles":
                    manifest[WAYSTATION_FOOTPRINTS] = pack_waystation_footprints()
            else:
                manifest[name] = pack_sprites(image, name, cols, rows)
    if args.waystation_gate:
        generated = Image.open(args.waystation_gate).convert("RGBA")
        manifest[WAYSTATION_GATE] = pack_sprites(generated, WAYSTATION_GATE, 2, 1)
    elif WAYSTATION_GATE in previous_manifest:
        manifest[WAYSTATION_GATE] = previous_manifest[WAYSTATION_GATE]
    if args.route_props:
        generated = Image.open(args.route_props).convert("RGBA")
        manifest[ROUTE_PROPS] = pack_sprites(generated, ROUTE_PROPS, 5, 1)
    elif ROUTE_PROPS in previous_manifest:
        manifest[ROUTE_PROPS] = previous_manifest[ROUTE_PROPS]
    for name in ("flame_fixtures", "flame_cycles", "scenery_motion", "gate_motion"):
        if name in previous_manifest and (DEST / f"{name}.webp").is_file():
            manifest[name] = previous_manifest[name]
    manifest_path.write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
