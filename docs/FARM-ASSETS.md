# The Farm: art needed

A Knight's Survival. Art to generate before the farm update is built.

## For the artist (Codex): what to deliver

This is an art-only task. The farm's game code comes later, in a separate update.

1. **Generate** each file below individually from its prompt, with the style line and farm palette line in front. Keep each selected original and its exact prompt as `assets/incoming/farm-<name>.png` and `assets/incoming/farm-<name>-prompt.txt`.
2. **Pack** each one into `assets/farm/<name>.png`:
   - exactly the cell size and grid in the tables (columns × rows);
   - nearest-neighbour scaling and binary alpha;
   - one shared scale per sheet;
   - a common bottom baseline for anything standing (crops, coop, nest, feeder, crate, scarecrow, barrel, sign, hens).
   - Icons (items, seeds, meals, tools) are centred in their cells.
   - The `farm_soil.png` tiles must be seamless (matching opposite edges).
   - `tools/import_generated_asset.py` shows the packing approach. It writes to `assets/art/`, so use a farm packer (like `tools/pack_seed_art.py`) that writes to `assets/farm/`.
3. **Record** everything in `assets/farm/manifest.json`, in the same shape as `assets/cottage/manifest.json`: cell, grid, source, frame bounds and prompt for each file.
4. **Validate** with a `tools/validate_farm_art.py` that checks every file in the checklist: dimensions, a non-empty cell for every frame, alpha, baselines and seamless soil edges.
5. **Write** `assets/farm/README.md`: what was made, any deviation from this spec and why, and how to re-run the packer and the validator.
6. **Don't change anything else.** Do not edit any `.js`, `.css` or `index.html` file. Don't revert or reformat the uncommitted changes already in the working tree; they're other work in progress.
7. **Priority:** section 1 (must have), then section 2 (nice to have), then section 3 (sounds). Tick the checklist at the bottom as files are finished.
8. **Sounds:** put them in `assets/audio/sfx/` as `.ogg` files, using the names in section 3. Use free sounds that games may use (CC0 or similar) or your own audio tool. List each sound's source and licence in the README. Don't add them to `js/sound.js`; that happens with the farm code.
9. **Commit and push only the farm files** to `main` on GitHub (Sireee-builds/A-Knight-s-Survival), so they can be checked there:
   - Stage files by explicit path only: `assets/farm/`, `assets/incoming/farm-*`, the farm sound files in `assets/audio/sfx/`, `tools/pack_farm_art.py`, `tools/validate_farm_art.py` and `docs/FARM-ASSETS.md`.
   - Never use `git add -A`, `git add .` or `git commit -a`. Other files in the working tree are unfinished work that must not be pushed.
   - Run `git status` before committing, and check that only those paths are staged.
   - Use a commit message like `Farm art: <what was added>`.
   - Pushing `main` redeploys the live site. That's fine, because the game doesn't load these files yet.
   - If the push is rejected, stop and report it. Do not force-push.

If a prompt can't produce something usable, say so in the README rather than drawing it by hand or substituting something else.

## Where it will plug in

Finished files go in `assets/farm/`. The farm code will load them from there.

## What the farm will be

The farm sits beside your cottage: the crop plot north of the south lane and the chicken yard south of it.

- **Crops.** Buy seeds from Mira and plant them in tilled plots. Water them each day (the well or a rain barrel refills your can), and they grow through the in-game days. Harvest them when ripe. Crops left dry for two days wither.
- **Chickens.** Fill the feeder, and hens lay eggs in the coop's nests each morning. Golden eggs are rare.
- **Cooking.** Tobin, or your cottage hearth, turns produce into meals. A meal gives a buff for your next expedition, like the hearty stew already does.
- **Selling.** Anything left in the shipping crate is sold overnight.
- **Upgrades.** The Home ledger adds more plots, a scarecrow (keeps crows off the crops), a rain barrel and a bigger coop.

Already in the game and reused: chickens (`assets/art/chicken.png`), crop beds, the trough, fences, the well and the shed.

## How to make them

1. Paste the **style line** into your image tool first, then one prompt.
2. Save each image with the file name shown. Exact sizes don't matter: the import tool scales each frame to the cell size listed.
3. Leave gaps between frames. Use a transparent background, or flat magenta (#FF00FF) if your tool can't do transparency.
4. In 4-row character sheets, the rows go **1 facing down**, **2 left**, **3 right**, **4 up**.

**Style line (paste first every time):**
> Pixel art game sprite sheet in the same style as my existing Ravenmoor art: 16-bit SNES-era pixel art, top-down three-quarter view, dark medieval fantasy, muted earthy palette with warm torch-orange and cold teal accents, crisp 1-pixel dark outline, hard pixel edges with no anti-aliasing or blur, consistent light from the top-left. Transparent background (PNG with alpha). No text, no labels, no grid lines, no drop shadow on the ground. Each frame evenly spaced in a neat grid, same size and same baseline in every frame.

**Add this for every farm item:**
> Farm palette: rich tilled-soil browns, fresh leaf greens and warm harvest yellows and oranges, slightly brighter and friendlier than the dungeon, matching a cosy village cottage garden.

---

## 1. Must have (the farm can't work without these)

| # | File | Cell size | Frames | What it is |
|---|---|---|---|---|
| 1 | `farm_soil.png` | 64 x 64 | 4 in a row | Grass, tilled dry, tilled watered, tilled with seeds |
| 2 | `crops.png` | 64 x 64 | 6 columns x 8 rows | Each crop through its growth stages |
| 3 | `farm_items.png` | 32 x 32 | 12 in a row | Harvested produce and eggs (icons) |
| 4 | `seed_packets.png` | 32 x 32 | 8 in a row | One seed packet per crop (icons) |
| 5 | `meals.png` | 32 x 32 | 8 in a row | Cooked meals (icons) |
| 6 | `coop.png` | 192 x 160 | 2 in a row | Chicken coop, door shut and open |
| 7 | `nest.png` | 48 x 40 | 3 in a row | Straw nest: empty, one egg, golden egg |
| 8 | `feeder.png` | 64 x 48 | 2 in a row | Grain feeder: empty, full |
| 9 | `ship_crate.png` | 80 x 64 | 2 in a row | Shipping crate: lid shut, lid open with produce |
| 10 | `farm_tools.png` | 32 x 32 | 6 in a row | Tool icons for the HUD and menus |

**1. farm_soil.png**
> Four square top-down ground tiles side by side, each one seamless and tileable on all four edges: 1 plain village grass that matches cobble-village grass; 2 freshly tilled dry soil in neat furrows, light brown; 3 the same tilled soil, dark and wet after watering, with a faint sheen; 4 tilled soil with a few seeds and tiny holes pressed in.

**2. crops.png**
> A crop growth sprite sheet: 8 rows (one crop per row) and 6 columns. Columns left to right: 1 seeds just planted (tiny mound); 2 small sprout; 3 young plant; 4 nearly grown; 5 ripe and ready to harvest (clearly bigger and colourful); 6 withered, dry and brown. Every plant sits on the same baseline at the bottom centre of its cell, with no soil tile under it. Rows: 1 turnip (white and purple bulb, leafy top); 2 carrot (feathery green top, orange shoulder showing); 3 cabbage (round pale green head); 4 wheat (golden stalks with heavy ears); 5 pumpkin (vine, big orange pumpkin when ripe); 6 woundwort, a healing herb (silvery leaves, small red flowers); 7 strawberry (low bush, red berries); 8 moonpetal (pale stems and silver-blue glowing flowers, a little magical).

**3. farm_items.png**
> Twelve small inventory icons in a row, each centred in its square and the same scale: turnip, carrot, cabbage, a wheat sheaf, pumpkin, a woundwort bundle tied with string, a handful of strawberries, a glowing moonpetal flower, a brown egg, a white egg, a golden egg with a soft shine, a bundle of chicken feathers.

**4. seed_packets.png**
> Eight small paper seed packets in a row, each folded and tied, with a simple picture of its plant on the front (no letters): turnip, carrot, cabbage, wheat, pumpkin, woundwort herb, strawberry, moonpetal (with a faint silver glow).

**5. meals.png**
> Eight small cooked-meal icons in a row, each in a rustic wooden bowl, plate or clay dish: 1 vegetable stew; 2 egg and turnip pie; 3 carrot cake; 4 pumpkin soup in a hollowed pumpkin; 5 woundwort tea in a clay cup with steam; 6 fresh bread loaf; 7 strawberry tart; 8 moonpetal broth that glows faint silver-blue.

**6. coop.png**
> A small wooden chicken coop for a cottage garden, three-quarter top-down view: raised on short legs with a little ramp, plank walls, a mossy shingle roof, straw poking out. Two frames: 1 the hatch door shut; 2 the door open with a dark inside.

**7. nest.png**
> A round straw nest on the ground, three frames: 1 empty; 2 with one brown egg; 3 with one golden egg that shines softly.

**8. feeder.png**
> A small wooden grain feeder trough for chickens, two frames: 1 empty; 2 full of yellow grain and seeds.

**9. ship_crate.png**
> A sturdy wooden shipping crate with iron corners and a hinged lid, two frames: 1 lid shut; 2 lid open, filled with vegetables and a few eggs.

**10. farm_tools.png**
> Six small icons in a row, each centred in its square: 1 an iron hoe; 2 a wooden watering can; 3 a cloth seed pouch; 4 a small curved sickle; 5 a single water drop (for the can's water level); 6 a bag of chicken grain.

---

## 2. Nice to have (the farm works without them, with code-drawn placeholders)

| # | File | Cell size | Frames | What it is |
|---|---|---|---|---|
| 11 | `scarecrow.png` | 64 x 112 | 2 in a row | Scarecrow (ledger upgrade), sways in the wind |
| 12 | `rain_barrel.png` | 48 x 64 | 2 in a row | Rain barrel (ledger upgrade): low, full |
| 13 | `farm_sign.png` | 64 x 64 | 1 | Wooden farm signpost by the plot |
| 14 | `crow.png` | 32 x 32 | 4 columns x 2 rows | Crow pest: row 1 flying, row 2 pecking |
| 15 | `fx_farm.png` | 48 x 48 | 4 columns x 3 rows | Effects: water splash, harvest pop, egg sparkle |
| 16 | `chicken_v2.png` | 32 x 32 | 4 columns x 6 rows | Better hens (see below) |
| 17 | `farm_plot_border.png` | 64 x 64 | 4 in a row | Low wooden plank edging around the plot: straight horizontal, straight vertical, corner, end post |

**11. scarecrow.png**
> A friendly-but-spooky village scarecrow on a wooden cross, straw stuffing, a patched red tunic, a sack head with a stitched face and a battered helmet like a knight's. Two frames swaying slightly left and right.

**12. rain_barrel.png**
> A wooden rain barrel with iron hoops and a small spout, two frames: 1 mostly empty; 2 full, with water visible at the rim.

**13. farm_sign.png**
> A small wooden signpost with a blank plank and a carved vegetable shape on it, no letters.

**14. crow.png**
> A black crow, 4 columns by 2 rows: row 1 flying with wings in four flap positions; row 2 standing on the ground and pecking, four frames.

**15. fx_farm.png**
> Three short effect animations, 4 frames each, one per row: row 1 a splash of water droplets landing and fading; row 2 a little green-and-gold leaf burst for a harvest; row 3 a small golden twinkle for collecting an egg.

**16. chicken_v2.png**
> A small farm hen sprite sheet, 4 columns by 6 rows: rows 1 to 4 walking (facing down, left, right, up, 4 frames each); row 5 pecking the ground (4 frames); row 6 sitting on a nest (2 frames, then 2 frames of a brown hen variant sitting). White hens with red combs, same size as my existing chicken.

**17. farm_plot_border.png**
> Four low wooden plank-edging pieces for a vegetable garden plot, seen from three-quarter top-down: 1 a straight horizontal edge; 2 a straight vertical edge; 3 a corner joint; 4 a short end post.

---

## 3. Sound

Short, clean farm sounds, about 0.2 to 1 second each and trimmed with no silence at the start. Put them in `assets/audio/sfx/` as `.ogg` files.

The knight has no special farming animation: when farming, the knight stands still while a tool icon pops up with a small effect. So no new hero art is needed.

| File | Sound |
|---|---|
| `hoe.ogg` | A hoe biting into soil |
| `water.ogg` | Water pouring from a can |
| `harvest.ogg` | A plant pulled from the ground |
| `egg.ogg` | Picking up an egg, a soft click |
| `cluck.ogg` | A hen clucking |
| `crow.ogg` | A crow cawing |
| `cook.ogg` | A short sizzle and bubble |

---

## Checklist

Must have:
- [x] `farm_soil.png`
- [x] `crops.png`
- [x] `farm_items.png`
- [x] `seed_packets.png`
- [x] `meals.png`
- [x] `coop.png`
- [x] `nest.png`
- [x] `feeder.png`
- [x] `ship_crate.png`
- [x] `farm_tools.png`

Nice to have:
- [x] `scarecrow.png`
- [x] `rain_barrel.png`
- [x] `farm_sign.png`
- [x] `crow.png`
- [x] `fx_farm.png`
- [x] `chicken_v2.png`
- [x] `farm_plot_border.png`

Sounds (`assets/audio/sfx/`):
- [x] `hoe.ogg`
- [x] `water.ogg`
- [x] `harvest.ogg`
- [x] `egg.ogg`
- [x] `cluck.ogg`
- [x] `crow.ogg`
- [x] `cook.ogg`
