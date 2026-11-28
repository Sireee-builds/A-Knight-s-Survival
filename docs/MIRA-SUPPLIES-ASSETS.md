# Mira's new supplies: art needed

A Knight's Survival. Art to generate before Mira's new supplies are added to her shop.

## For the artist (Codex): what to deliver

This is an art-only task. The supplies' game code comes later, in a separate update.

1. **Generate** each sheet below from its prompt, with the style line and the supplies palette line in front.
   - Keep each selected original as `assets/incoming/supplies-<name>.png`.
   - Keep its exact prompt beside it as `assets/incoming/supplies-<name>-prompt.txt`.
2. **Pack** each sheet into `assets/supplies/<name>.png`:
   - exactly the cell size and grid in the tables (columns × rows);
   - nearest-neighbour scaling, binary alpha and one shared scale per sheet;
   - each icon centred in its own cell, with no pieces of neighbouring icons. Find each drawn object in the source rather than slicing it evenly, the way `tools/pack_farm_art.py` does for crops.
3. **Record** everything in `assets/supplies/manifest.json`, in the same shape as `assets/farm/manifest.json`: cell, grid, source, frame bounds and prompt.
4. **Validate** with `tools/validate_supplies_art.py`. Check dimensions, that every cell has art, binary alpha, and no stray pieces or extra objects in a cell (like `tools/validate_farm_art.py`).
5. **Write** `assets/supplies/README.md`: what was made, any deviation from this file and why, and how to rerun the packer and the validator.
6. **Don't change anything else.** Do not edit any `.js`, `.css` or `index.html` file. Don't revert or reformat the uncommitted changes already in the working tree; they're other work in progress.
7. **Commit and push only the supplies files** to `main` on GitHub (Sireee-builds/A-Knight-s-Survival):
   - Stage by explicit path only: `assets/supplies/`, `assets/incoming/supplies-*`, `tools/pack_supplies_art.py`, `tools/validate_supplies_art.py` and `docs/MIRA-SUPPLIES-ASSETS.md`.
   - Never use `git add -A`, `git add .` or `git commit -a`.
   - Run `git status` before committing, and check that only those paths are staged.
   - Use a commit message like `Supplies art: <what was added>`.
   - If the push is rejected, stop and report it. Do not force-push.
8. Tick the checklist at the bottom as files are finished. If a prompt can't produce something usable, say so in the README rather than drawing it by hand.

## What the supplies are

Mira sells things you prepare before you set out, like the Whetstone and the Ward Charm she already sells. You can carry one of each. Each is used up on your next expedition or forest trip. New ones join her shelves as the main story goes on:

| # | Supply | Chapter | Price | Effect on your next trip |
|---|---|---|---|---|
| 1 | Bandage Roll | 1 | 35c | Heal 15% of your health each time you clear a hall |
| 2 | Holy Water | 1 | 60c | +20% damage against the Spire's undead |
| 3 | Heartstone Polish | 1 | 55c | The Heartstone takes 25% less damage at each bastion |
| 4 | Lucky Crown | 1 | 45c | +25% crowns from foes |
| 5 | Antidote Vial | 1 | 40c | Bloaters' poison clouds can't hurt you |
| 6 | Thornproof Wraps | 2 | 50c | Crawlers and cursed roots can't root you in place |
| 7 | Trail Rations | 2 | 30c | Resting at a campfire heals you fully instead of half |
| 8 | Watchman's Whistle | 3 | 50c | Bandits deal 15% less damage to you |
| 9 | Glowcap Oil | 4 | 45c | Nights in the Thornwood are as bright as dusk |
| 10 | Sunfire Flask | 5 | 90c | +15% damage against bosses |

## How to make them

1. Paste the **style line** into your image tool first, then the **supplies palette line**, then one prompt.
2. Save each image with the file name shown. Exact sizes don't matter; the packer scales each icon to its cell.
3. Leave clear gaps between icons. Use a transparent background, or flat magenta (#FF00FF) if your tool can't do transparency.

**Style line (paste first every time):**
> Pixel art game sprite sheet in the same style as my existing Ravenmoor art: 16-bit SNES-era pixel art, top-down three-quarter view, dark medieval fantasy, muted earthy palette with warm torch-orange and cold teal accents, crisp 1-pixel dark outline, hard pixel edges with no anti-aliasing or blur, consistent light from the top-left. Transparent background (PNG with alpha). No text, no labels, no grid lines, no drop shadow on the ground. Each icon evenly spaced in a neat row, same scale, centred in its space.

**Supplies palette line (paste second):**
> Shop item icons for a village apothecary and general store: worn leather, waxed cord, glass vials, brass caps and parchment labels with simple shapes but no letters. Each item reads clearly at 48 pixels: a bold silhouette, one strong colour accent, and a dark outline. Match my existing Healing Draught, Ward Charm and Whetstone icons.

---

## 1. Must have

| # | File | Cell size | Frames | What it is |
|---|---|---|---|---|
| 1 | `mira_supplies.png` | 48 x 48 | 10 columns x 1 row | One icon per supply, in the order of the table above |

**1. mira_supplies.png**
> Ten small shop item icons in a single row, each centred in its own square, all at the same scale. In order, left to right:
> 1 a rolled linen bandage tied with red cord;
> 2 a small round glass flask of holy water with a silver stopper and a faint pale-blue glow;
> 3 a little clay jar of glowing teal polish, with a soft cloth draped over its lip;
> 4 a single gold crown coin on a leather thong, with a tiny four-leaf clover stamp;
> 5 a slim green glass vial with a cork, and a white leaf on its paper label;
> 6 a bundle of leather wrist and shin wraps, studded with tiny iron rivets, with a sprig of thorn tucked in;
> 7 a cloth-wrapped trail ration: a heel of bread, dried meat and an apple, tied with string;
> 8 a small brass watchman's whistle on a chain, with a red cord tassel;
> 9 a small oil flask with a glowing yellow-green mushroom-cap stopper;
> 10 a round iron-banded flask with a warm orange fire glowing inside and sparks rising from its mouth.

---

## 2. Optional: shop polish

These make the new shop screen richer. The shop already works without them.

| # | File | Cell size | Frames | What it is |
|---|---|---|---|---|
| 2 | `mira_portrait_large.png` | 192 x 256 | 1 | Mira, half body, for the shop's left column |
| 3 | `mira_shop_backdrop.png` | 240 x 320 | 1 | Her shelves, shown behind her in the shop screen |
| 4 | `chapter_badges.png` | 24 x 24 | 5 columns x 1 row | Small "Chapter 1" to "Chapter 5" badges for locked shop items |

**2. mira_portrait_large.png**
> A half-body portrait of Mira the village merchant: long curly red hair, a warm knowing smile, a cream apron over a teal blouse with rolled sleeves, holding a small leather coin pouch. She faces slightly to the right. Plain dark background. Use my existing Mira dialogue portrait (`assets/art/portraits.png`) as the reference for her face, hair and clothes.

**3. mira_shop_backdrop.png**
> The inside of a small village sundries shop seen from the counter: wooden shelves packed with glass bottles, draughts in red and green, jars, rolled bandages, seed packets, hanging dried herbs and a brass scale. Warm lamplight from the left. No people, no letters. Soft focus is fine, but keep hard pixel edges.

**4. chapter_badges.png**
> Five small round brass seal badges in a row, each with a simple pressed symbol for a story chapter, no letters or numbers: 1 a tower, 2 a thorny branch, 3 a campfire on a road, 4 a crescent moon over a spring, 5 a broken crown.

---

## Checklist

Must have:
- [x] `mira_supplies.png`

Optional:
- [ ] `mira_portrait_large.png`
- [x] `mira_shop_backdrop.png`
- [x] `chapter_badges.png`
