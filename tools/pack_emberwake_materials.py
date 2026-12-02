"""Pack the generated Emberwake crossing and molten basalt source art."""
import argparse
from pathlib import Path

from PIL import Image


def main():
    args = argparse.ArgumentParser(description=__doc__)
    args.add_argument("crossing", type=Path)
    args.add_argument("lava", type=Path)
    art = args.parse_args()
    dest = Path(__file__).resolve().parent.parent / "assets" / "ashenhold"

    with Image.open(art.crossing) as sheet:
        assert sheet.size == (1024, 1536) and sheet.mode == "RGBA"
        # Measured crop bounds align both strips to the same rail gauge.
        for name, left, right in (("obsidian_rail_bed", 158, 428), ("riveted_grate_deck", 586, 864)):
            strip = sheet.crop((left, 69, right, 1461)).resize((216, 1112), Image.Resampling.LANCZOS)
            strip.save(dest / (name + ".webp"), lossless=True, method=4)

    with Image.open(art.lava) as image:
        assert image.width == image.height
        image.convert("RGB").resize((972, 972), Image.Resampling.LANCZOS).save(
            dest / "molten_basalt.webp", quality=93, method=4
        )


if __name__ == "__main__":
    main()
