# Ravenmoor: art and sound for the new features

This list covers the features done so far (NPC knowledge, relics) and the ones still coming (new enemies and abilities, sound and music, village life).

**Nothing here is required.** Every item already has a code-drawn or code-generated fallback, so the game runs without it. When you add a file, the game picks it up and uses it instead of the fallback.

Already covered by the art in `assets/art/` (no new art needed): all 9 villagers with 4-direction walk cycles, ghoul, wisp, skeleton archer, brute, hexer, all 3 bosses, chest, torches, Heartstone, ballista, furniture, pickups and the blessing icons.

## How to make them

1. Paste the **style line** below into ChatGPT, then paste one prompt after it.
2. Save each image with the file name shown and drop it in `assets/incoming/`. I'll cut it, scale it to the exact cell size and pack it into the game with `tools/import_generated_asset.py`, so the sizes don't need to be pixel-perfect.
3. A sheet with gaps between the frames is fine. A fully transparent background is best. If ChatGPT won't make one, use flat magenta (#FF00FF) and I'll remove it.

**Style line (paste first every time):**
> Pixel art game sprite sheet in the same style as my existing Ravenmoor art: 16-bit SNES-era pixel art, top-down three-quarter view, dark medieval fantasy, muted earthy palette with warm torch-orange and cold teal accents, crisp 1-pixel dark outline, hard pixel edges with no anti-aliasing or blur, consistent light from the top-left. Transparent background (PNG with alpha). No text, no labels, no grid lines, no drop shadow on the ground. Each frame evenly spaced in a neat grid, same character size and same baseline in every frame.

Direction order for any 4-row sheet: **row 1 facing down (toward camera), row 2 facing left, row 3 facing right, row 4 facing up (away)**. This matches the villager and enemy sheets you already have.

---

## 1. Relics and loot (in the game now)

| File | Cell size | Frames | Used for |
|---|---|---|---|
| `relics.png` | 32x32 | 7 columns x 2 rows (14 icons) | Relic icons: the floating drop, the relic table, the pause menu |
| `relic_table.png` | 96x96 | 1 | The relic table in your cottage (it currently reuses the tavern table) |
| `quest_marks.png` | 16x24 | 3 | Marks above villagers: quest available, in progress, ready to hand in |

**relics.png**
> A sprite sheet of 14 magical relic icons, 7 columns and 2 rows, each icon centered in its own square cell with empty space around it, each glowing faintly in its own colour. In this order, left to right, top row first: 1 a bone-white horned skull helm (Warden's Helm); 2 a teal silver locket on a broken chain (Vael's Locket); 3 a cracked black iron crown with red gems (The Hollow Crown); 4 a glowing orange ember heart in a cage of iron (Ember Heart); 5 a long yellowed ghoul fang on a cord (Ghoul's Tooth); 6 a single blue-black raven feather (Raven Feather); 7 a worn gold coin with a hole punched through (Miser's Coin); 8 a small brass pilgrim's lantern with pale yellow light (Pilgrim's Lantern); 9 a twisted iron thorn spike (Iron Thorn); 10 a lavender-glass monocle on a chain (Seer's Monocle); 11 a long leather and steel gauntlet (Long Gauntlet); 12 a pale blue crescent moonstone pendant (Moonstone Pendant); 13 a pair of scorched boots with tiny embers (Smouldering Boots); 14 a grey carved stone charm with a rune (Stoneskin Charm).

**relic_table.png**
> A single small wooden side table with a dark red cloth runner, seen from top-down three-quarter view, with three empty little velvet cushions on top for displaying trinkets. Warm brown wood like a cosy cottage. One object, centered.

**quest_marks.png**
> Three small floating quest markers in a row, side by side: 1 a gold exclamation mark on a tiny parchment banner (quest available); 2 a grey-silver hourglass (quest in progress); 3 a gold check mark with a small sparkle (quest ready to hand in). Bold and readable at tiny size.

Optional: **NPC portraits** for the dialogue box, `portraits.png`, 96x96 cells, 9 across (Maud, Hale, Pell, Wren, Brannoc, Mira, Tobin, Gorm, Ilse):
> Nine head-and-shoulders character portraits in a single row, each in its own square cell, facing slightly toward the viewer, matching my existing villager sprites: 1 Elder Maud, old woman village elder with grey braid and green shawl; 2 Captain Hale, scarred middle-aged guard captain in steel and a blue tabard; 3 Pell, young shepherd with a straw hat and crook; 4 Wren, small freckled orphan girl with messy auburn hair; 5 Brannoc, huge bald blacksmith with a soot-stained leather apron; 6 Mira, sharp-eyed shopkeeper woman with a headscarf and coin pouch; 7 Old Tobin, round cheerful tavern keeper with a white beard; 8 Gorm, red-nosed scruffy drunk with a tankard; 9 Sister Ilse, gentle priestess in a cream hood with gold trim. Plain dark background inside each cell is fine.

## 2. New enemies and abilities (next feature)

Planned enemies: **Shieldbearer** (skeleton with a tower shield that blocks hits from the front), **Plague Bloater** (slow, swells up and bursts), **Shade** (a ghost that blinks behind you), **Gargoyle** (sits as a statue, then wakes and dives).
Planned player abilities, picked as blessings: **Throwing Axe**, **Shield Bash**, **War Cry**, **Shadow Dash**.

| File | Cell size | Frames | Notes |
|---|---|---|---|
| `shieldbearer.png` | 64x96 | 3 x 4 directions | Walk cycle; shield always held in front |
| `bloater.png` | 96x96 | 3 x 4 directions | Waddling walk |
| `shade.png` | 64x96 | 3 x 4 directions | Floating, see-through at the hem |
| `gargoyle.png` | 96x96 | 4 x 2 | Row 1: statue (frame 1) then 3 wake-up frames. Row 2: 4 flying frames |
| `fx_new.png` | 64x64 | 4 x 4 | Row 1 bloater burst, row 2 shade blink puff, row 3 shield spark, row 4 war cry shockwave ring |
| `ability_icons.png` | 32x32 | 4 x 1 | Throwing Axe, Shield Bash, War Cry, Shadow Dash |
| `axe.png` | 32x32 | 4 x 1 | Spinning thrown axe, 4 rotation steps |

**shieldbearer.png**
> Walk cycle sprite sheet for an undead skeleton soldier in rusted chainmail carrying a huge battered wooden tower shield with an iron rim and a faded red raven emblem, and a short rusty sword. 3 walking frames per row, 4 rows: facing down, facing left, facing right, facing up. The shield is always held in front of the body. Bony, grim, a little hunched.

**bloater.png**
> Walk cycle sprite sheet for a bloated plague zombie: a swollen, sickly green-grey body with bulging pustules glowing faint yellow-green, tiny legs, stitched rags, a slack jaw. Slow waddling walk, 3 frames per row, 4 rows: facing down, facing left, facing right, facing up. Gross but readable, not gory.

**shade.png**
> Walk cycle sprite sheet for a floating shade: a tall ghostly figure in a tattered dark violet hooded cloak, no legs, the bottom of the cloak fading into wisps of smoke, two cold white glowing eyes, long thin clawed hands. Hovering bob animation, 3 frames per row, 4 rows: facing down, facing left, facing right, facing up.

**gargoyle.png**
> Sprite sheet for a stone gargoyle, 4 frames per row, 2 rows. Row 1: frame 1 a crouched grey stone gargoyle statue on a small plinth, motionless; frames 2 to 4 it cracks, glowing orange eyes open and its wings start to spread. Row 2: four frames of the gargoyle flying, wings flapping, claws forward, seen from top-down three-quarter view. Mossy weathered grey stone.

**fx_new.png**
> Effects sprite sheet, 4 frames per row, 4 rows, each frame in its own square cell. Row 1: a sickly green gas burst expanding and fading. Row 2: a violet shadow puff for a teleport, appearing then dissolving. Row 3: a small bright white and yellow spark burst from metal hitting a shield. Row 4: a golden shockwave ring expanding outward and fading.

**ability_icons.png**
> Four square skill icons in a row, each with an ornate dark iron frame: 1 a spinning bearded throwing axe; 2 a round steel shield bashing forward with motion lines; 3 an open-mouthed warrior's helm shouting with golden sound waves; 4 a dark violet silhouette dashing with a trail of shadow.

**axe.png**
> A small throwing axe with a dark wooden handle and a bright steel head, shown in 4 rotation steps in a row (0, 90, 180 and 270 degrees), for a spinning projectile.

## 3. Sound and music (optional, free sources)

I'll make every sound effect and a simple music loop in code (Web Audio), so the game needs no audio files. If you want real recordings instead, put them in `assets/audio/` with these names and the game will use them. **Use .ogg or .mp3.**

**Sound effects (`assets/audio/sfx/`):** `swing`, `hit`, `crit`, `hurt`, `roll`, `die`, `coin`, `potion`, `door`, `chest`, `relic`, `blessing`, `boss_roar`, `arrow`, `explode`, `shield_block`, `ui_click`, `ui_open`, `footstep`, `heartstone_hit`.

**Music (`assets/audio/music/`):** `village_day`, `village_night`, `act1_gloomhalls`, `act2_crypts`, `act3_throne`, `siege`, `boss`, `victory`, `defeat`.

**Where to get them free (allowed in games):**
- **Kenney.nl:** packs "RPG Audio", "Impact Sounds" and "Interface Sounds". CC0, so no credit needed. Best match for swings, hits, coins and UI.
- **OpenGameArt.org:** search for "medieval", "dungeon ambience" and "fantasy music". Filter the license to CC0, or CC-BY if you credit the artist.
- **Freesound.org:** filter by "Creative Commons 0". Good for a crowd, fire crackle, wind, church bell and rooster.
- **Pixabay Music and Sound Effects:** free to use with no credit. Search "medieval tavern", "dark ambient" and "epic battle".
- **Incompetech (Kevin MacLeod):** medieval and dark fantasy music under CC-BY. Credit him in the README.

## 4. Village life (feature 4)

Day and night (the night tint, moon, stars and fireflies) is done in code. Your villagers already have 4-direction walk cycles, so their routines need no new art. These add polish:

| File | Cell size | Frames | Notes |
|---|---|---|---|
| `window_glow.png` | 32x32 | 1 | Warm lit-window overlay laid on buildings at night |
| `lamppost.png` | 48x112 | 2 | Frame 1 unlit (day), frame 2 lit (night) |
| `campfire.png` | 64x64 | 4 | Night bonfire in the square, looping flames |
| `sleep_bubble.png` | 24x24 | 3 | "Zzz" bubble for sleeping villagers |
| `gifts.png` | 32x32 | 8 x 1 | Friendship reward items, one per villager quest-giver |

**window_glow.png**
> One small cottage window seen from the front, glowing with warm orange-yellow candlelight from inside, with a soft light falloff around the frame. Only the window and its glow, nothing else.

**lamppost.png**
> Two frames side by side of the same tall wrought-iron village lamppost with a small square lantern on top: frame 1 unlit in daylight, frame 2 lit at night with a warm orange flame and a soft glow.

**campfire.png**
> Four-frame looping animation of a village bonfire: a ring of stones, crossed logs and lively orange and yellow flames with a few sparks. The flames change shape in each frame.

**sleep_bubble.png**
> Three frames of a small cartoon "Z z z" sleep bubble rising and fading, pale blue-white with a dark outline.

**gifts.png**
> Eight small reward item icons in a row, each in its own square cell: 1 Elder Maud's healing herb bundle tied with twine; 2 Captain Hale's old steel guard badge; 3 Pell's carved wooden shepherd's whistle; 4 Wren's lucky river pebble with a painted star; 5 Brannoc's tiny forged iron horseshoe charm; 6 Mira's embroidered coin purse; 7 Old Tobin's sealed bottle of honey mead; 8 Sister Ilse's silver sun pendant.
