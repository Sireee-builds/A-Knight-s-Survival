# Mira supplies

The ten new supply icons are in `mira_supplies.png` (128 x 128 cells, ten columns). `chapter_badges.png` has five 64 x 64 chapter seals for locked stock, and `mira_shop_backdrop.png` is the 600 x 800 shop interior. Each selected generated original and exact prompt is saved under `assets/incoming/supplies-*`. The manifest records cells, grids, sources, prompts, and frame bounds.

The optional large Mira portrait was omitted because the game already has Mira's portrait. Her shop continues to use the existing portrait. The initial portrait and backdrop generations had extra objects; a clean backdrop was regenerated and selected.

Run from the repository root with Python, Pillow, and NumPy:

```sh
python tools/pack_supplies_art.py
python tools/validate_supplies_art.py
```

The packer detects individual icons by their transparent gaps, then applies one shared scale, nearest neighbour resizing, binary alpha, and centering. The validator checks the delivered sheets and their source art. The game uses the new icons in Mira's shop and the Bag, the chapter seals on locked cards, and the shop interior behind Mira's existing portrait.

The sheets are packed at high resolution and downscaled smoothly (Lanczos) from the originals, because the game shows the icons at 44 to 80 px and a 48 px cell looked blocky. The game scales them down in the browser with smooth image rendering.
