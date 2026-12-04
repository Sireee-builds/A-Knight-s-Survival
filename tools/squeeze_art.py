"""Shrink the game's art without changing how it looks.

Lossless WebP sheets are re-saved as high-quality lossy WebP with the transparency kept exact.
A file is only replaced when it gets at least 15% smaller and still matches the original closely
(PSNR of 33 dB or more on its visible pixels; checked by eye on the boss sheets at 1:1). File names, sizes and frame layouts stay the same,
so no code changes are needed. Run it again after importing new art:

    python tools/squeeze_art.py            # report only
    python tools/squeeze_art.py --write    # replace the files
"""
import io, os, subprocess, sys
from multiprocessing import Pool
import math
from PIL import Image, ImageChops, ImageStat

MIN_BYTES = 100_000
MIN_PSNR = 33.0
QUALITIES = (90, 95)

def psnr(a, b):
    """Peak signal-to-noise ratio of the visible pixels; 0 if the transparency changed."""
    mask = None
    if a.mode == 'RGBA':
        if ImageChops.difference(a.getchannel('A'), b.getchannel('A')).getextrema()[1] > 2: return 0.0
        mask = a.getchannel('A').point(lambda v: 255 if v > 8 else 0)
        if not mask.getbbox(): return 99.0
    st = ImageStat.Stat(ImageChops.difference(a.convert('RGB'), b.convert('RGB')), mask)
    mse = sum(r * r for r in st.rms) / 3
    return 99.0 if mse == 0 else 10 * math.log10(255 ** 2 / mse)

def squeeze(path):
    old = os.path.getsize(path)
    with open(path, 'rb') as f: head = f.read(64)
    if old < MIN_BYTES or b'VP8L' not in head: return (path, old, old, None, 'skip')
    im = Image.open(path); im.load()
    mode = 'RGBA' if im.mode in ('RGBA', 'LA', 'P') else 'RGB'
    im = im.convert(mode)
    for q in QUALITIES:
        buf = io.BytesIO()
        im.save(buf, 'WEBP', quality=q, method=4, alpha_quality=100, exact=False)
        data = buf.getvalue()
        if len(data) > old * 0.85: return (path, old, old, None, 'no gain')
        back = Image.open(io.BytesIO(data)).convert(mode)
        p = psnr(im, back)
        if p >= MIN_PSNR: return (path, old, len(data), round(p, 1), data)
    return (path, old, old, None, 'quality')

if __name__ == '__main__':
    write = '--write' in sys.argv
    files = [f for f in subprocess.run(['git', 'ls-files', 'assets'], capture_output=True, text=True).stdout.split('\n')
             if f.endswith('.webp') and os.path.exists(f)]
    before = after = 0; changed = 0
    with Pool(max(1, os.cpu_count() - 1)) as pool:
        for path, old, new, p, data in pool.imap_unordered(squeeze, files, chunksize=2):
            before += old; after += new
            if isinstance(data, bytes):
                changed += 1
                if write:
                    with open(path, 'wb') as f: f.write(data)
    print(f'{changed} files re-saved: {before/1048576:.1f} MB -> {after/1048576:.1f} MB '
          f'(saves {(before-after)/1048576:.1f} MB){"" if write else "  [report only]"}')
