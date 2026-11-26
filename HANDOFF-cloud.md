# Ravenmoor handoff (2026-11-26)

## Game
- `index.html` is the whole game in one file: HTML canvas with no build step. Open it in a browser to play.
- The hero atlas and the tile atlas are embedded inside it as base64, so it runs without any other files.
- The last cloud version is artifact v6 at https://claude.ai/artifact/5qNasCcKQP5MFFd9rrNUu7. No more versions will be published there.

## Processed assets
- `hero_atlas.png` is 672x2304 px. Cells are 224x192. The feet anchor is at (112, 176). Each cell is drawn at 0.5 world units per pixel.
  - Rows 0-3: walk, facing down, left, right, up.
  - Rows 4-7: attack, same direction order.
  - Rows 8-11: roll, same direction order.
  - Columns are frames 0-2.
- `tiles/tiles_atlas.png` is 1024x640 px, made of 128 px tiles, 8 per row. Each tile is drawn at 64 world units.
  - Row 0, village: grass, grass 2, flowers, dirt, cobble, crops, wall top, wall face.
  - Row 1, interior: wood, stone, chapel tile, carpet, timber wall, stone wall, plaster wall, door mat.
  - Rows 2-4, Act I Gloomhalls / Act II Crypts / Act III Throne: floor, floor 2, cracked, bones, wall face, wall top, portcullis, open door.

## Sources and scripts
- `hero_walk.png`, `hero_attack.png` and `hero_dodge.png` are Sire's original uploads.
- `tiles/tiles_*.png` are Sire's five original tileset sheets.
- `process_hero.py` rebuilds the hero atlas (Python 3 with Pillow and NumPy). Before running it, change the U path to point to the hero sheets.
- `tiles/tiles.py` rebuilds the tile atlas. After running it, clear the white checker pixels in the door tiles. That step is not in the script yet.
- To swap in a new atlas, re-encode it as base64 and replace `HERO_IMG.src` or `TATL.src` in `index.html`.

## Key code entry points in index.html
- `drawPlayer` handles the hero sprite and its effects.
- `renderVillageBgT`, `renderInteriorBgT` and `renderDungeonBgT` draw the tiled backgrounds.
- `humanSprite` and the `GHOUL`/`HEXER` grids are the code-drawn sprites still used for NPCs and monsters.
- `resize` sets `S` (zoom) and `PXU` (pixel buffer density).
- Asset list for the art still to make: https://claude.ai/artifact/DBcicybsajKMZBXLnE8P5V
