"""Build Pilgrim Road scenery and motion from the game's shipped pixel art."""

import json

import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageEnhance, ImageFilter, ImageOps

from pack_pilgrimage import DEST, ROOT, RESAMPLE


FRAMES = 12
MANIFEST = DEST / "manifest.json"


def cells(path, width, height, frames):
    with Image.open(path) as source:
        return [source.crop((i * width, 0, (i + 1) * width, height)).convert("RGBA")
                for i in frames]


def prop(name, frame, size=176):
    return cells(DEST / f"{name}.webp", size, size, [frame])[0]


def save(sheet, name, cell, cols, rows, manifest):
    sheet.save(DEST / f"{name}.webp", lossless=True, method=4)
    manifest[name] = [cell, cols, rows]


def place_piece(tile, piece, width, x, bottom, *, reverse=False, darken=1):
    piece = piece.crop(piece.getchannel("A").getbbox())
    if reverse:
        piece = ImageOps.mirror(piece)
    s = round(width * piece.height / piece.width)
    piece = ImageEnhance.Brightness(piece.resize((width, s), RESAMPLE)).enhance(darken)
    tile.alpha_composite(piece, (x - width // 2, bottom - s))


def rubble_piece(source, outline):
    """Isolate one intact stone along its outline in the Crypt rubble sprite."""
    mask = Image.new("L", source.size)
    ImageDraw.Draw(mask).polygon(outline, fill=255)
    piece = source.copy()
    piece.putalpha(ImageChops.multiply(source.getchannel("A"), mask))
    return piece


def pack_ruins(manifest):
    column = prop("ch6_echo_props", 5)
    bones = prop("ch6_echo_props", 7)
    stone = prop("ch7_crypt_props", 7)
    brambles, = cells(ROOT / "assets/updates/tw_brambles.png", 96, 64, [0])
    temple = prop("ch10_gate_props", 6, 256).rotate(-47, Image.Resampling.BICUBIC, expand=True)
    left_chip = rubble_piece(stone, [(33,151),(43,144),(58,136),(68,137),(76,145),
                                     (79,155),(75,163),(66,167),(43,167),(34,162)])
    right_chip = rubble_piece(stone, [(110,151),(116,143),(129,135),(138,137),(147,144),
                                      (153,155),(151,162),(141,166),(120,165),(111,160)])
    # Keep carved rubble in single pieces and use plain stones for the outcrops.
    recipes = [
        [(column,186,138,241,False,.91),(left_chip,52,63,250,True,.92)],
        [(stone,160,105,245,False,.92),(bones,114,169,250,True,.94)],
        [(stone,196,128,250,False,.93)],
        [(stone,181,128,250,True,.88)],
        [(brambles,134,141,245,False,1.02),(right_chip,58,68,250,False,.88),
         (left_chip,37,102,250,True,.89)],
        [(brambles,152,110,247,True,1.02),(left_chip,54,177,251,False,.91)],
        [(column,188,125,242,True,.76),(right_chip,54,174,250,False,.82)],
        [(left_chip,104,146,239,True,.77),(right_chip,79,82,248,False,.83),
         (left_chip,44,195,250,False,.87)],
        [(temple,183,134,242,False,.88),(right_chip,54,75,250,False,.98)],
        [(column,182,116,244,False,.93),(left_chip,61,183,250,True,.92)],
    ]
    tile_size = 256
    strip = Image.new("RGBA", (tile_size * len(recipes), tile_size))
    for i, recipe in enumerate(recipes):
        tile = Image.new("RGBA", (tile_size, tile_size))
        for piece, width, x, floor, reverse, brightness in recipe:
            place_piece(tile, piece, width, x, floor, reverse=reverse, darken=brightness)
        strip.paste(tile, (i * tile_size, 0))
    save(strip, "route_props", tile_size, len(recipes), 1, manifest)


def pack_gate(manifest):
    # The Waystation uses the original overgrown timber gate from Thornwood.
    gates = cells(ROOT / "assets/updates/tw_westgate.png", 96, 128, [0, 1])
    tile_size = 384
    sheet = Image.new("RGBA", (tile_size * 2, tile_size))
    for i, gate in enumerate(gates):
        cropped = gate.crop((2, 34, 94, 126))
        # Both states share the same aperture, scale and floor contact.
        native = cropped.resize((336, 336), Image.Resampling.NEAREST)
        sheet.paste(native, (i * tile_size + 24, tile_size - 342))
    save(sheet, "ch8_waystation_gate", tile_size, 2, 1, manifest)


class Frame:
    def __init__(self, image):
        self.image = image
        self.pixels = np.asarray(image)
        self.y, self.x = np.indices(self.pixels.shape[:2], dtype=np.float32)
        self.size = image.width

    def polygon(self, points, feather):
        layer = Image.new("L", self.image.size)
        ImageDraw.Draw(layer).polygon(points, fill=255)
        return np.asarray(layer.filter(ImageFilter.GaussianBlur(feather))) / 255

    def sample(self, x, y):
        sx = np.rint(x).clip(0, self.size - 1).astype(np.intp)
        sy = np.rint(y).clip(0, self.size - 1).astype(np.intp)
        return Image.fromarray(self.pixels[sy, sx])

    def warp(self, dx, dy):
        return self.sample(self.x - dx, self.y - dy)


def bell(frame, t):
    # At the hinge, the moving silhouette meets the unmoving bracket.
    mask = Image.new("L", frame.image.size)
    ImageDraw.Draw(mask).polygon([(81,46),(95,46),(99,56),(109,72),(125,111),
                                 (123,128),(108,130),(102,139),(74,139),(67,129),
                                 (47,126),(47,112),(63,73),(74,57)], fill=255)
    piece, base = frame.image.copy(), frame.image.copy()
    alpha = frame.image.getchannel("A")
    piece.putalpha(ImageChops.multiply(alpha, mask))
    base.putalpha(ImageChops.multiply(alpha, ImageOps.invert(mask)))
    moving = piece.rotate(5.2 * np.sin(t), Image.Resampling.BICUBIC, center=(88,47))
    return Image.alpha_composite(base, moving)


def sign(frame, t):
    # Only the lower edge of the red pennant moves.
    weight = frame.polygon([(103,70),(117,68),(145,105),(143,119),(106,123),(101,86)], 2)
    length = np.clip((frame.y - 72) / 29, 0, 1)
    return frame.warp(weight * length * (6 * np.sin(t - length) + 1.6 * np.sin(2*t)), 0)


def journal(frame, t):
    weight = frame.polygon([(44,51),(63,31),(74,29),(101,50),(99,57),(79,67),(51,73)], 4)
    lift = weight * (1 - np.cos(t)) * 2.4
    return frame.warp(-.4 * lift, -lift)


def tent(frame, t):
    # Keep poles and ridge fixed and let the loose apron flex over them.
    weight = frame.polygon([(72,49),(93,61),(148,74),(157,96),(133,115),(110,130),(93,123)], 3)
    distance = np.clip((frame.y - 53) / 61, 0, 1)
    wave = np.sin(t - frame.x * .046) * distance * weight
    return frame.warp(wave * 4.5, wave * 5.6)


def with_rune_light(frame, t, bounds, sep, strength):
    l, top, r, bottom = bounds
    inside = (frame.x >= l) & (frame.x < r) & (frame.y >= top) & (frame.y < bottom)
    rgb = frame.pixels[..., :3].astype(np.float32)
    red, green, blue = rgb.transpose(2, 0, 1)
    teal = np.clip((np.minimum(green, blue) - red - 7) / 26, 0, 1)
    teal *= np.clip((green - 78) / 77, 0, 1)
    wave = np.cos(t + sep)
    light = strength * inside * teal * wave
    out = frame.pixels.copy()
    out[..., :3] = np.clip(rgb * (1 + light[..., None]), 0, 255).astype(np.uint8)
    return Image.fromarray(out)


def ward(frame, t):
    return with_rune_light(frame, t, (57,39,122,137), frame.y * .043, .28)


def echo_arch(frame, t):
    return with_rune_light(frame, t, (55,63,121,128), frame.y * .078, .34)


def junction(frame, t):
    return with_rune_light(frame, t, (15,81,161,143), -frame.x * .092, .33)


def pressure_plate(frame, t):
    return with_rune_light(frame, t, (19,47,158,135), np.hypot(frame.x-88,frame.y-90)*.13, .29)


def anchor(frame, t):
    center = frame.polygon([(98,70),(155,70),(164,101),(154,128),(102,128),(92,101)], 5)
    sparks = frame.polygon([(107,0),(154,0),(147,61),(101,65)], 5)
    return frame.warp(0, center * (np.sin(t) * 6.2) + sparks * (np.sin(t + .8) * 6))


def portal(frame, t):
    # Spin the existing light inside its arch, keeping the stone and threshold fixed.
    shape = [(96,99),(106,84),(124,77),(142,84),(157,98),(160,187),(95,187)]
    mask = frame.polygon(shape, 2)
    reach = frame.polygon([(101,102),(113,89),(130,83),(148,96),(153,182),(102,182)], 8)
    dx, dy = frame.x - 129, frame.y - 141
    turn = np.sin(t) * .29 * reach
    moved = frame.sample(129 + dx * np.cos(turn) - dy * np.sin(turn),
                         141 + dx * np.sin(turn) + dy * np.cos(turn))
    moved.putalpha(Image.fromarray((mask * 255).astype(np.uint8)))
    return moved


def pack_motion(manifest, name, size, loops):
    sheet = Image.new("RGBA", (size * FRAMES, size * len(loops)))
    for row, (source, index, animate) in enumerate(loops):
        frame = Frame(prop(source, index, size))
        for i in range(FRAMES):
            tile = animate(frame, np.pi * 2 * i / FRAMES)
            sheet.paste(tile, (size * i, size * row))
    save(sheet, name, size, FRAMES, len(loops), manifest)


if __name__ == "__main__":
    manifest = json.loads(MANIFEST.read_text(encoding="utf-8"))
    pack_ruins(manifest)
    pack_gate(manifest)
    pack_motion(manifest, "scenery_motion", 176, [
        ("ch6_echo_props", 1, ward),
        ("ch6_echo_props", 2, echo_arch),
        ("ch7_crypt_props", 4, bell),
        ("ch8_waystation_props", 0, sign),
        ("ch8_waystation_props", 1, journal),
        ("ch8_waystation_props", 5, tent),
        ("ch9_underroad_props", 5, junction),
        ("ch9_underroad_props", 1, pressure_plate),
    ])
    pack_motion(manifest, "gate_motion", 256, [
        ("ch10_gate_props", 7, anchor),
        ("first_gate", 3, portal),
    ])
    MANIFEST.write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
