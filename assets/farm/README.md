# Farm art

Seventeen generated pixel art sheets for the cottage farm are packed here. The ten required sheets cover soil, eight crops and their stages, items, seed packets, meals, coop, nest, feeder, shipping crate, and tools. Seven optional sheets add the scarecrow, rain barrel, sign, crow, effects, improved hens, and plot border.

Each selected original is in `assets/incoming/farm-<name>.png`, beside its exact generation prompt in `farm-<name>-prompt.txt`. The prompts use the style and farm palette from `docs/FARM-ASSETS.md`, with existing village tiles, icons, and chicken art supplied as style references where appropriate. `manifest.json` records the source, prompt, cell size, grid, and visible bounds for every frame.

The packer uses one scale per sheet, nearest neighbour resizing, binary alpha, centered icons, and aligned bottom baselines. It extends generated soil texture through the source's ragged transparent rim and matches opposite edge pixels so every 64 × 64 soil tile is opaque and seamless. This is mechanical cleanup of the generated artwork.

Revised after review (28 November 2026). These notes replace the soil description above.

- **Crops, sign and plot border** are cut by finding each drawn object in the source, not by slicing it into equal parts. Equal slicing put pieces of neighbouring plants into the wrong frames, and clipped the tops of tall ones. Small loose pieces, such as a leaf or a petal, join the nearest whole object.
- **The sign** was generated as four near-identical copies. The first copy is used, so the cell holds one signpost.
- **Soil tiles** are cut from inside each generated tile's dark, ragged outline (10% in from its solid edge). Each edge is then blended into the texture just past the opposite edge (14 px). The tile repeats with no seam and no rim.
- **The validator** now also checks for stray pieces in a frame, more than one object in a sign or border cell, soil seams, and soil rims.

No requested file was substituted. The 8 × 6 crop sheet is dense, so its growth stages are small at native resolution; the packed frames remain individually visible.

## Rebuild and check

From the repository root, with Python, Pillow, and NumPy installed:

```sh
python tools/pack_farm_art.py
python tools/validate_farm_art.py
```

Pass specific names to the packer to rebuild selected sheets, for example `python tools/pack_farm_art.py crops coop`. The validator checks every art and sound file in the farm checklist.

## Sounds

The seven files in `assets/audio/sfx/` are original, short, mono effects synthesized for this project using noise, tones, and envelopes, then encoded as Ogg Vorbis. There are no third party samples. They may be used and modified with this game.

| File | Source | Licence |
| --- | --- | --- |
| `hoe.ogg` | Original synthesized soil impact and scrape | Project original; unrestricted use with this game |
| `water.ogg` | Original synthesized pour and drops | Project original; unrestricted use with this game |
| `harvest.ogg` | Original synthesized rustle and pull | Project original; unrestricted use with this game |
| `egg.ogg` | Original synthesized soft click and chime | Project original; unrestricted use with this game |
| `cluck.ogg` | Original synthesized two part hen call | Project original; unrestricted use with this game |
| `crow.ogg` | Original synthesized rough crow call | Project original; unrestricted use with this game |
| `cook.ogg` | Original synthesized sizzle and bubbles | Project original; unrestricted use with this game |
