# Ravenmoor: art and sound for the new updates

Artwork status: the named PNGs in this specification are present. The latest source, prompt and runtime audit is `assets/completion-audit.json`; see `assets/ASSET-COMPLETION.md` for the portrait, monster-effect and level-up additions. The original specification is retained below.


A Knight's Survival. Covers every update up to *The Thornwood* (27 November 2026) and replaces the open items of `ASSETS-NEEDED.md`. The same list as `ASSETS-NEEDED-UPDATES.pdf`.

**What this list covers.** All art and sound the game still lacks:

1. **The Thornwood**: the new forest biome, its foes, characters, props and effects
2. **Gear drops**: weapon and armor types
3. **Trophy Hall**: 23 trophies (16 base, 6 from the Thornwood, 1 level-50 trophy)
4. **Cottage upgrades**: Feather Bed, Herb Garden, Training Dummy, Runed Hearthstone, Home ledger, Wolf Pelt Rug
5. **Equipment and character screen**: optional polish
6. **Sound and music**: every effect and track the game plays, using the names the code really uses

**Already done, not needed again:** every file in the first `ASSETS-NEEDED.md` (relics, relic table, quest marks, portraits, the new enemies and abilities, effects, the village-life props) is in `assets/art/`. The Armory Rack already uses the existing furniture sheet.

**Nothing here is required.** Every item has a code-drawn or recoloured placeholder, so the game is fully playable now. Each item is marked with where it plugs in; most need a small code change when the file arrives.

## How to make them

1. Paste the **style line** into ChatGPT (or another image tool) first, then paste one prompt after it.
2. Save each image with the file name shown and drop it in `assets/incoming/`. It gets cut, scaled to the exact cell size and packed with `tools/import_generated_asset.py`, so sizes don't need to be pixel-perfect.
3. Gaps between frames are fine. A transparent background is best; if the tool won't make one, use flat magenta (#FF00FF).
4. For any 4-row character or enemy sheet, rows go: **1 facing down** (toward camera), **2 facing left**, **3 facing right**, **4 facing up** (away).

**Style line (paste first every time):**
> Pixel art game sprite sheet in the same style as my existing Ravenmoor art: 16-bit SNES-era pixel art, top-down three-quarter view, dark medieval fantasy, muted earthy palette with warm torch-orange and cold teal accents, crisp 1-pixel dark outline, hard pixel edges with no anti-aliasing or blur, consistent light from the top-left. Transparent background (PNG with alpha). No text, no labels, no grid lines, no drop shadow on the ground. Each frame evenly spaced in a neat grid, same character size and same baseline in every frame.

**Add this for Thornwood items:**
> Forest palette: deep moss greens, bark browns and amber lantern light, a little darker and wilder than the village.

---

## 1. The Thornwood

West gate of Thornwick → Trailhead, Old Road, Hunter's Lodge, Wolf Hollow, Bandit Camp, Rootbound Shrine, Heart Glade. Everything below currently uses darkened village art, recoloured enemy sheets or drawn shapes.

### 1a. Ground and tiles

Plugs into `renderBg()` in `js/thornwood.js`.

| File | Cell size | Frames | Used now |
|---|---|---|---|
| `tw_floor.png` | 128 x 128 | 3 variants in a row | Village grass, dark green wash |
| `tw_path.png` | 128 x 128 | 1 | Village dirt, darkened |
| `tw_path_edge.png` | 128 x 128 | 4 (top, bottom, left, right edge) | Blurred mask in code |
| `tw_clearing.png` | 128 x 128 | 1 | Light wash in code |
| `tw_thicket.png` | 128 x 128 | 1 | Dense baked trees |
| `tw_decals.png` | 32 x 32 | 8 in a row | Drawn dots and shapes |
| `tw_stream.png` (later) | 128 x 128 + 64 x 64 | 1 water tile + 3 stones | Not in the game yet |

**tw_floor.png**
> Three seamless, tileable top-down forest floor textures side by side, each a square tile: 1 dark mossy grass; 2 moss with scattered fallen pine needles; 3 moss with small clover patches. Darker and mossier than village grass. Each tile must tile perfectly on all four edges.

**tw_path.png**
> One seamless, tileable top-down tile of a packed-earth forest path with small exposed roots, pebbles and brown leaf litter. Tiles perfectly on all four edges.

**tw_path_edge.png**
> Four square edge pieces in a row where dark mossy grass meets a packed-earth path: grass on top fading to dirt, grass on the bottom, grass on the left, grass on the right. Soft, ragged, natural edge, no straight lines.

**tw_clearing.png**
> One seamless, tileable top-down tile of a sunlit forest clearing: bright soft moss with dappled patches of warm sunlight coming through the leaves. Tiles perfectly on all four edges.

**tw_thicket.png**
> One seamless, tileable top-down tile of an impassable bramble thicket seen from above: dense tangled thorny vines, dark leaves and a few red berries, almost no ground visible. Tiles perfectly on all four edges.

**tw_decals.png**
> Eight small forest floor decorations in a row, each in its own square cell: 1 a scatter of orange fallen leaves; 2 brown leaves; 3 a cluster of red-capped toadstools; 4 pale brown mushrooms; 5 small white wildflowers; 6 small purple wildflowers; 7 a mossy pebble pile; 8 a fern sprig.

**tw_stream.png** (later)
> One seamless, tileable top-down tile of a shallow clear forest stream with dark pebbles under rippling water, then three separate flat mossy stepping stones.

### 1b. Trees and plants

Plugs into the `vdraw()` calls and the deep-forest bake in `renderBg()`.

| File | Size each | Variants | Used now |
|---|---|---|---|
| `tw_pines.png` | about 150 x 210 | 3 | Village pine, darkened |
| `tw_oaks.png` | about 190 x 210 | 2 | Village tree, darkened |
| `tw_deadtree.png` | about 150 x 200 | 1 | Not present |
| `tw_hearttree.png` | 256 x 320 | 1 | Village tree tinted red |
| `tw_brambles.png` | about 96 x 64 | 3 | Not present |
| `tw_logs.png` | about 128 x 48 | 2 | Not present |
| `tw_stumps.png` | about 64 x 48 | 2 | Village stump, darkened |

**tw_pines.png**
> Three tall dark forest pine trees side by side, each a single tree with its trunk base at the bottom: 1 tall and narrow; 2 wide and full; 3 old and slightly bent with a broken branch. Darker green and taller than a village pine.

**tw_oaks.png**
> Two old gnarled oak trees side by side, wide twisted trunks, moss on the bark, heavy dark-green canopies: 1 full and round; 2 lopsided with a hollow in the trunk.

**tw_deadtree.png**
> One dead, cursed thorn tree: black twisted bare branches covered in long thorns, a few sickly green glowing veins in the bark, no leaves.

**tw_hearttree.png**
> One enormous ancient tree, the heart of a forest curse: a massive twisted trunk split open in the middle with glowing red veins running through the bark, thorny roots spreading out at the base, a dark crimson-tinged canopy. The lair of a witch-like forest boss. Imposing and eerie.

**tw_brambles.png**
> Three bramble bushes side by side: 1 a low thorny bramble patch; 2 a round leafy bush with red berries; 3 a tangle of brambles with a few white flowers.

**tw_logs.png**
> Two fallen tree logs lying horizontally side by side: 1 a mossy log with a few mushrooms growing on it; 2 a hollow log with a dark open end.

**tw_stumps.png**
> Two tree stumps side by side: 1 a cut stump with visible rings and moss; 2 a jagged broken stump with roots.

### 1c. Places and props

| File | Size | Frames | Used now |
|---|---|---|---|
| `tw_lodge.png` | 192 x 192 | 1 | Village shed + chimney, darkened |
| `tw_pelt_rack.png` | 64 x 64 | 1 | Drawn shapes |
| `tw_tents.png` | 96 x 96 | 3 colours in a row | Drawn triangles |
| `tw_barricade.png` | 128 x 64 | 1 | Not present |
| `tw_stones.png` | 64 x 96 | 2 variants | Village stone wall, darkened |
| `tw_altar.png` | 96 x 64 | 2 (cursed, cleansed) | Drawn shapes |
| `tw_thornwall.png` | 144 x 96 | Row 1: 3 sway · Row 2: 4 parting | Drawn vines |
| `tw_westgate.png` | 96 x 128 | 2 (closed, open) | Drawn posts and log |
| `tw_signs.png` | 64 x 64 | 2 | Drawn signs |

**tw_lodge.png**
> One half-ruined hunter's log lodge in a forest, top-down three-quarter view: dark timber walls, a sagging moss-covered roof with a few missing shingles, a stone chimney with a thin curl of smoke, a lit window and a heavy wooden door. One building, centered.

**tw_pelt_rack.png**
> One wooden drying rack made of lashed branches with two animal pelts stretched on it.

**tw_tents.png**
> Three small bandit tents side by side, made of patched and stitched canvas held up by rough poles: 1 dirty brown; 2 faded red; 3 dark green. Each with an open flap.

**tw_barricade.png**
> One bandit camp barricade, wide and low: a row of sharpened wooden stakes tied with rope, angled outward, a torn cloth banner hanging from one stake.

**tw_stones.png**
> Two ancient mossy standing stones side by side, each tall and narrow with faint carved spiral runes: 1 straight; 2 leaning and cracked.

**tw_altar.png**
> Two frames of the same low stone forest altar wrapped in roots: frame 1 cursed, with pulsing sickly green light seeping through the cracks and thorny roots gripping it; frame 2 cleansed, the roots withered back, soft warm golden light on the stone.

**tw_thornwall.png**
> A wide wall of thick thorny vines blocking a forest path, 4 frames per row, 2 rows. Row 1: three frames of the vines swaying slightly (repeat the first to make 4). Row 2: four frames of the vines pulling apart and opening in the middle, ending with a clear gap.

**tw_westgate.png**
> Two frames of a rustic village gate arch made from a fallen log resting across two upright posts, with vines growing over it: frame 1 closed with a wooden barrier and a chain across; frame 2 open and overgrown, the path clear.

**tw_signs.png**
> Two weathered wooden signposts side by side, each a post with a single plank sign pointing sideways: 1 pointing right with a small carved deer antler symbol (to the lodge); 2 pointing left with a small carved house symbol (to the village). No letters.

### 1d. Enemies

Same layout as the existing enemy sheets: **3 columns** (idle, step, attack wind-up) by **4 rows** (down, left, right, up), feet at bottom centre. Extra frames go in additional rows below. Plugs into the `SKIN` table in `js/thornwood.js`.

| File | Cell | Extra rows | Used now |
|---|---|---|---|
| `thorn_wolf.png` | 64 x 64 | Row 5: lunge (3) | Ghoul sheet, grey-brown |
| `wolf_alpha.png` | 96 x 96 | Row 5: howl (2) | Ghoul sheet, large, pale |
| `bramble_crawler.png` | 64 x 64 | Row 5: bite (3) | Ghoul sheet, green, low |
| `bandit_cutthroat.png` | 64 x 96 | Row 5: knife throw (2), sidestep (1) | Built-in pixel character |
| `bandit_bowman.png` | 64 x 96 | Row 5: draw and loose (3) | Pixel character + drawn bow |
| `hollow_bandit.png` | 64 x 96 | Rows 5-8: enraged glow copy of rows 1-4 | Pixel character, green skin |
| `cursed_root.png` | 64 x 96 | 1 row only: 4 pulse + 1 break | Drawn roots |
| `rotwood_treant.png` | 128 x 160 | Row 5: slam (3) · Row 6: root summon (3) | Brute sheet, green-brown |
| `teo_thorned.png` | 64 x 96 | Row 5: slash (2), throw (1) | Built-in pixel character |
| `boss_briar.png` | 128 x 160 | Row 5: volley, ring, summon · Row 6: rooting roar (3) · Rows 7-8: phase 2 and 3 idle (3 each) | Hexmother sheet, green |

**thorn_wolf.png**
> Sprite sheet for a lean feral forest wolf with grey-brown matted fur, thorny brambles caught in its coat and glowing amber eyes. 3 frames per row (idle, step, crouched wind-up), 4 rows facing down, left, right, up. Then a fifth row of 3 frames of it lunging forward with jaws open.

**wolf_alpha.png**
> Sprite sheet for a huge pale-grey alpha wolf, scarred muzzle, a bone-and-fang charm around its neck, bigger and bulkier than a normal wolf. 3 frames per row (idle, step, wind-up), 4 rows facing down, left, right, up. Then a fifth row with 2 frames of it howling, head thrown back.

**bramble_crawler.png**
> Sprite sheet for a low creeping creature made of tangled thorny brambles and roots, six spindly root legs, a wide thorny maw and two green glowing eyes. 3 frames per row (idle, step, wind-up), 4 rows facing down, left, right, up. Then a fifth row of 3 frames biting.

**bandit_cutthroat.png**
> Walk sprite sheet for a lean forest bandit in a dark hooded leather jerkin, a cloth mask over the lower face, two curved knives. 3 frames per row (idle, step, wind-up), 4 rows facing down, left, right, up. Then a fifth row: 2 frames throwing a knife, 1 frame sidestepping.

**bandit_bowman.png**
> Walk sprite sheet for a forest bandit archer in a patched green hooded cloak with a quiver on the back and a short wooden bow. 3 frames per row (idle, step, wind-up), 4 rows facing down, left, right, up. Then a fifth row of 3 frames: nocking, drawing, loosing an arrow.

**hollow_bandit.png**
> Walk sprite sheet for a cursed bandit turned hollow: grey-green skin, empty glowing green eyes, thorns pushing out of the shoulders, ragged bandit clothes, a rusty cleaver. 3 frames per row (idle, step, wind-up), 4 rows facing down, left, right, up. Then 4 more rows identical to the first four but with a strong green glow around the body (enraged).

**cursed_root.png**
> One row of 5 frames of a thick cursed root bursting up from the ground, thorny and dark with pulsing green glowing veins: frames 1-4 the glow pulses brighter and dimmer; frame 5 the root snapped and broken.

**rotwood_treant.png**
> Sprite sheet for a large rotting tree creature: a hunched body of dark rotten wood, moss and mushrooms, long heavy branch arms, a hollow face with dim green eyes. 3 frames per row (idle, step, wind-up), 4 rows facing down, left, right, up. Row 5: 3 frames slamming both arms into the ground. Row 6: 3 frames raising its arms as roots burst up around it.

**teo_thorned.png**
> Walk sprite sheet for a young man half-consumed by a forest curse: messy red hair, a ragged travelling coat, green glowing eyes, thorny vines wrapped around his arms, a short sword. 3 frames per row (idle, step, wind-up), 4 rows facing down, left, right, up. Then a fifth row: 2 frames slashing, 1 frame throwing.

**boss_briar.png**
> Boss sprite sheet for Old Mother Briar, a tall ancient forest witch made of bark and thorns: a crooked back, long thorny fingers, a crown of twisted branches, a cloak of moss and dead leaves, glowing red eyes. 3 frames per row (idle, step, wind-up), 4 rows facing down, left, right, up. Row 5: casting a thorn volley, casting a ring of thorns, summoning with arms raised. Row 6: 3 frames of a rooting roar, mouth wide, roots rising around her. Row 7: 3 idle frames in phase 2, with red glowing cracks across her bark. Row 8: 3 idle frames in phase 3, burning with red light and half her branches broken.

### 1e. Characters

Same layout as the villager sheets: **64 x 96 cells**, 3 walking frames by 4 directions. Plugs into `NPC_ART` and `NPC_ART_NAMES` in `js/game.js`; portraits go in the list in `js/expansion_art.js`. Currently all four use the built-in pixel character.

| File | Cell | Frames | Who |
|---|---|---|---|
| `wenna.png` | 64 x 96 | 3 x 4 | Wenna the Trapper, at the Hunter's Lodge |
| `aldous.png` | 64 x 96 | 3 x 4 | Brother Aldous, a pilgrim on the Old Road |
| `teo_cursed.png` | 64 x 96 | 3 x 4 | Teo in the Heart Glade (talking, before a fight) |
| `teo.png` | 64 x 96 | 3 x 4 | Teo healed, at home in Thornwick |
| `portraits_tw.png` | 96 x 96 | 4 in a row | Dialogue portraits, same size as `portraits.png` |

**wenna.png**
> Walk cycle sprite sheet for Wenna, a tough woman forest trapper: a long green hunting coat, a fur cape over the shoulders, long auburn hair in a loose braid, a hunting knife and a coil of rope at her belt. 3 walking frames per row, 4 rows facing down, left, right, up.

**aldous.png**
> Walk cycle sprite sheet for Brother Aldous, a kind middle-aged travelling monk: cream pilgrim robes with gold trim, a hood down around his shoulders, a walking staff with a small sun symbol, a satchel. 3 walking frames per row, 4 rows facing down, left, right, up.

**teo_cursed.png**
> Walk cycle sprite sheet for Teo, a young man under a forest curse: messy red hair, a ragged travelling coat, green glowing eyes, small thorns growing from his arms and neck. Unarmed, sorrowful posture. 3 walking frames per row, 4 rows facing down, left, right, up.

**teo.png**
> Walk cycle sprite sheet for Teo, a young man with messy red hair, recovered and at home: a clean simple village shirt and vest, healed green scars on his hands. 3 walking frames per row, 4 rows facing down, left, right, up.

**portraits_tw.png**
> Four head-and-shoulders character portraits in a single row, each in its own square cell, facing slightly toward the viewer, matching my existing Ravenmoor portraits: 1 Wenna, weathered woman trapper with auburn braid, green coat and fur cape; 2 Brother Aldous, kind middle-aged monk in cream robes with gold trim; 3 Teo cursed, young red-haired man with glowing green eyes and thorns on his neck; 4 Teo healed, the same young man smiling tiredly in a clean shirt. Plain dark background inside each cell is fine.

### 1f. Projectiles and effects

| File | Cell | Frames | Used now |
|---|---|---|---|
| `tw_projectiles.png` | 32 x 32 | Row 1: knife, 4 rotations · Row 2: thorn spike, 4 rotations | Drawn line / drawn spike |
| `tw_spikes.png` | 64 x 64 | 4 (warning ring, then erupting) | Drawn ring and spikes |
| `tw_rooted.png` | 64 x 64 | 4 (3 loop + 1 snap) | Drawn vines |
| `tw_howl.png` | 128 x 64 | 4 | Particle burst |
| `tw_rootring.png` | 128 x 64 | 4 | Drawn flashing ring |
| `tw_wolfbane.png` | 32 x 32 | 4 | Floating text only |

**tw_projectiles.png**
> Projectile sheet, 4 frames per row, 2 rows, each frame in its own square cell. Row 1: a small thrown knife with a dark handle and steel blade, rotated 0, 90, 180 and 270 degrees. Row 2: a sharp dark-green thorn spike with a faint green glow, rotated the same way.

**tw_spikes.png**
> Four frames of an attack effect on the ground: frame 1 a faint green warning circle on the soil; frame 2 cracks appear; frame 3 sharp wooden thorn spikes burst up through the ground; frame 4 the spikes at full height.

**tw_rooted.png**
> Four frames of thorny green vines wrapping around a character's legs and lower body, shown on their own with no character: frames 1-3 the vines tighten and writhe (looping); frame 4 the vines snap and break apart.

**tw_howl.png**
> Four frames of a wide, flat pale-blue sound shockwave ring expanding outward from a centre point and fading, seen from top-down three-quarter view, as an oval.

**tw_rootring.png**
> Four frames of a wide oval ring of glowing red and green thorny roots on the ground, flashing brighter each frame as a warning before an attack.

**tw_wolfbane.png**
> Four frames of a pale silver-blue glowing oil shimmer that runs along a sword blade, shown on its own as a streak of light, flickering.

### 1g. Icons and items

| File | Cell | Frames | Used now |
|---|---|---|---|
| `relic_fang.png` | 32 x 32 | 1 (goes in a new 3rd row of `relics.png`) | Coloured gem |
| `tw_items.png` | 32 x 32 | 6 in a row | Text only, or the Thornguard icon |

**relic_fang.png**
> One magical relic icon, centered in a square cell with space around it, glowing faintly bone-white: a long curved wolf fang tied on a leather cord with two small carved beads (Wolf-Fang Charm).

**tw_items.png**
> Six small item icons in a row, each centered in its own square cell: 1 Briarheart Mail, a heirloom chest armor of dark mail woven with living thorny vines and a red heart-shaped gem; 2 a small corked glass vial of pale silver-blue oil (Wolfbane oil); 3 a folded square of thick grey wolf fur (fur lining); 4 a worn leather satchel with a broken strap; 5 a folded sealed letter with a red wax seal; 6 a battered tin hip flask.

The Wolf Pelt Rug and the 6 Thornwood trophies are in sections 3 and 4.

---

## 2. Gear drops

Five weapon types and five armor types, each in four rarities. Right now `js/gear.js` draws a tiny 12 x 12 pixel icon in code for each. Rarity is already shown by the frame colour in the game, so the icons should be plain (no coloured border).

| File | Cell | Frames | Notes |
|---|---|---|---|
| `gear_icons.png` | 32 x 32 | 5 x 2 | Row 1 weapons, row 2 armor. Plugs into `icon()` in `js/gear.js`. |
| `hero_attack_spear.png` (optional) | 224 x 192 | 3 x 4 | Same layout and size as `hero_attack.png` (672 x 768). |
| `hero_attack_daggers.png` (optional) | 224 x 192 | 3 x 4 | The knight swings a sword whatever is equipped; |
| `hero_attack_hammer.png` (optional) | 224 x 192 | 3 x 4 | these would show the real weapon. |
| `hero_attack_axe.png` (optional) | 224 x 192 | 3 x 4 | The biggest job on this list. |

**gear_icons.png**
> Ten equipment icons in a grid, 5 columns and 2 rows, each centered in its own square cell, no frames or borders. Row 1 weapons: 1 a straight knightly longsword (Blade); 2 a long spear with a leaf-shaped steel head; 3 a crossed pair of short daggers (Twin Daggers); 4 a heavy square-headed warhammer; 5 a broad single-bladed battle axe. Row 2 chest armor: 6 a polished steel breastplate (forged armor); 7 a studded leather brigandine vest; 8 a thick heavy suit of layered mail and plates (Bastion Mail); 9 dark armor covered in sharp metal thorns (Thornguard); 10 flowing cream pilgrim robes with a rope belt.

**hero_attack_spear / daggers / hammer / axe** (optional)
> Attack sprite sheet for my knight hero (attach `assets/art/hero_attack.png` as the reference and say: same knight, same size, same layout), now attacking with a *[long spear thrust / pair of twin daggers in quick cuts / heavy two-handed warhammer overhead smash / broad battle axe wide sweep]*. 3 frames per row (wind-up, strike, follow-through), 4 rows facing down, left, right, up.

---

## 3. Trophy Hall

Each earned trophy hangs as a small shield on the cottage's back wall, and the Trophy Hall panel lists them all. Both are drawn in code now (`drawWall()` in `js/home.js` and the `.hall-shield` style in `css/home.css`).

| File | Cell | Frames | Notes |
|---|---|---|---|
| `trophy_shield.png` | 32 x 32 | 2 | Frame 1 not yet earned (dark, empty), frame 2 earned |
| `trophy_icons.png` | 32 x 32 | 8 x 3 (23 used) | One emblem per trophy, laid on the shield and shown in the panel |

**trophy_shield.png**
> Two frames of the same small heater-shaped wooden wall shield hanging from an iron peg: frame 1 dark, dusty and empty with no emblem (not yet earned); frame 2 polished warm wood with a gold rim and a faint golden shine (earned). The centre of frame 2 is left plain so an emblem can be placed on it.

**trophy_icons.png**
> Twenty-three small gold heraldic emblems in a grid, 8 columns and 3 rows (the last cell empty), each centered in its own square cell, simple and readable at tiny size. In order, left to right, top row first: 1 a boot print (First Steps); 2 a cracked skull (Bone Breaker); 3 a broken witch's hex sigil (Hex Unwoven); 4 a falling crown (Crownfall); 5 a steady open hand (Steady Hand); 6 an unbroken shield (Untouched); 7 crossed swords with a small 100 tally of five marks (A Hundred Fallen); 8 a pile of skulls (A Thousand Fallen); 9 a single rising star (Seasoned); 10 three rising stars (Veteran of the Spire); 11 an ornate heirloom sword hilt (Heirloom); 12 a small open reliquary box (Collector); 13 a hammer and anvil (Brannoc's Masterwork); 14 an overflowing coin chest (Full Coffers); 15 three linked cursed rings (Thrice Cursed); 16 a cosy cottage with smoke from the chimney (Home Sweet Home); 17 a pine tree and a lodge (Into the Thornwood); 18 a broken wolf fang (Pack Breaker); 19 a cleansed standing stone with a sun (Root and Branch); 20 a severed thorny branch (Briar's End); 21 two clasped hands (A Sister's Brother); 22 a sword point-down in the ground (Hard Justice); 23 a crowned knight helm in a laurel wreath (Legend of Thornwick: level 50).

---

## 4. Cottage upgrades

Bought from the Home ledger by the cottage door. All are drawn in code now (`quilt()`, `planter()`, `dummy()` and the hearthstone glow in `js/home.js`). The Armory Rack already uses the existing furniture art.

| File | Size | Frames | Notes |
|---|---|---|---|
| `bed_quilts.png` | 64 x 32 | 3 | Feather Bed levels 1-3, laid over the existing bed: violet, blue, red |
| `herb_planter.png` | 64 x 32 | 2 (sway) | Herb Garden; one planter per level |
| `training_dummy.png` | 48 x 64 | 2 (level 1, level 2) | Training Dummy |
| `hearthstone_runes.png` | 64 x 64 | 4 (glow loop) | Runed Hearthstone, over the hearth |
| `wolf_rug.png` | 96 x 96 | 1 | Wolf Pelt Rug (unlocks after the Wolf Alpha) |
| `home_ledger.png` | 48 x 48 | 1 | The "Improve" ledger by the door; nothing is drawn there now |
| `home_upgrades.png` | 32 x 32 | 6 in a row | Icons for the ledger menu |

**bed_quilts.png**
> Three frames of the same quilted bed blanket seen from above, rectangular, to lay over a wooden bed: 1 a plain violet patchwork quilt; 2 a thicker blue quilt with a feather pillow; 3 a rich deep-red feather quilt with gold stitching and two plump pillows.

**herb_planter.png**
> Two frames of the same long wooden indoor planter box full of green herbs (sage, thyme, a few small yellow flowers): the herbs sway slightly between the frames.

**training_dummy.png**
> Two frames of a straw training dummy on a wooden post with a crossbar for arms and a sackcloth head: frame 1 plain with one red target circle painted on the chest; frame 2 the same dummy wearing a dented old helmet and a scrap of mail, with two target rings.

**hearthstone_runes.png**
> Four looping frames of glowing pale-blue runes carved into a flat hearthstone, the runes slowly pulsing brighter and dimmer. Only the stone and its runes, nothing else.

**wolf_rug.png**
> One large grey wolf pelt rug lying flat on a floor, seen from top-down three-quarter view, with the head at the top and the legs spread out. Cosy, not gory.

**home_ledger.png**
> One small wooden lectern with a thick open ledger book, a quill in an inkpot and a lit candle on the corner.

**home_upgrades.png**
> Six small icons in a row, each centered in its own square cell: 1 a plump feather pillow (Feather Bed); 2 a sprig of green herbs (Herb Garden); 3 a straw training dummy head (Training Dummy); 4 a weapon rack with a sword and a shield (Armory Rack); 5 a glowing blue rune stone (Runed Hearthstone); 6 a folded grey wolf pelt (Wolf Pelt Rug).

---

## 5. Equipment and character screen (optional)

The screen already uses the hero art and `icons_items.png`, so it is complete. These would polish it:

| File | Cell | Frames | Notes |
|---|---|---|---|
| `stat_icons.png` | 32 x 32 | 4 in a row | Beside Strength, Vitality, Agility and Focus |
| `levelup.png` | 64 x 64 | 4 | A burst on the knight when he gains a level |

**stat_icons.png**
> Four small character-stat icons in a row, each centered in its own square cell with an ornate dark iron frame: 1 a clenched armored fist (Strength); 2 a red heart (Vitality); 3 a winged boot (Agility); 4 a glowing blue eye (Focus).

**levelup.png**
> Four frames of a golden level-up effect: a ring of warm golden light rises from the ground with small sparkles, grows, and fades out.

---

## 6. Sound and music

Every sound and track is made in code with Web Audio right now, so no files are needed. To use real recordings, put them in `assets/audio/sfx/` or `assets/audio/music/` with these exact names (`.ogg`, or `.mp3` if `EXT` is changed) and add the names to `AUDIO_FILES` at the top of `js/sound.js`.

**Note:** the names in the first `ASSETS-NEEDED.md` don't match what the game plays (for example it says `swing` and `potion`; the game calls them `spin` and `drink`). Use the names below.

### Sound effects (`assets/audio/sfx/`)

| Name | Plays when |
|---|---|
| `hit` | Teo's strikes, as your ally |
| `hurt` | You take a hit |
| `die` | A foe is slain |
| `roll` | Dodge roll |
| `spin` | Spin skill |
| `step` | Footstep |
| `drink` | Drinking a draught, resting |
| `coin` | Picking up crowns |
| `shard` | Picking up a shard |
| `buy` | Buying in a shop |
| `anvil` | Forging, buying an upgrade |
| `relic` | Finding a relic or gear |
| `bless` | Choosing a blessing, equipping |
| `door` | Doors, gates, area changes |
| `win` | Room cleared, trophy, victory |
| `wave` | Siege wave, wolf howl |
| `boss` | A boss appears (roar) |
| `slam` | Heavy boss and brute slams |
| `shoot` | Arrows and thrown knives |
| `orb` | Magic bolts and thorn volleys |
| `explode` | Plague Bloater bursts |
| `swell` | Bloater swells up |
| `blink` | Shade teleports |
| `wake` | Gargoyle wakes |
| `block` | Shieldbearer blocks a hit |
| `axe` | Throwing Axe |
| `cry` | War Cry |
| `blip` | Menu click, open, close |
| `no` | Can't do that (no draughts, too poor) |

### New Thornwood sounds (need a small code change)

These have no sound of their own yet; each borrows one of the above. The new names need adding to `js/thornwood.js` when the files arrive.

| Name | For | Borrows now |
|---|---|---|
| `howl` | Wolf and Wolf Alpha howl | `wave` |
| `knife` | Bandit Cutthroat and Teo throwing knives | `shoot` |
| `snare` | Bramble Crawler or Briar rooting you | none |
| `treant_slam` | Rotwood Treant slam | `slam` |
| `briar_roar` | Old Mother Briar's roar and phase changes | `slam` |
| `forest_day`, `forest_night` | Ambience loops: wind and birds by day, crickets and owls at night | none |

### Music (`assets/audio/music/`, looping)

| Name | Plays in |
|---|---|
| `village_day` | Thornwick by day |
| `village_night` | Thornwick at night |
| `interior` | Inside buildings and the cottage |
| `act1`, `act2`, `act3` | The Spire: Gloomhalls, Crypts, Throne |
| `forest` | The Thornwood (new) |
| `siege` | Bastion siege waves |
| `boss` | Any boss fight |

### Free sources (allowed in games)

- **Kenney.nl**: "RPG Audio", "Impact Sounds", "Interface Sounds". CC0, no credit needed. Best for hits, coins and UI.
- **OpenGameArt.org**: search "medieval", "forest ambience", "fantasy music". Filter to CC0, or CC-BY and credit the artist.
- **Freesound.org**: filter by "Creative Commons 0". Good for wolf howls, forest birds, crickets, wood creaks.
- **Pixabay** music and sound effects: free with no credit. Search "dark forest", "medieval tavern", "epic battle".
- **Incompetech (Kevin MacLeod)**: medieval and dark fantasy music, CC-BY. Credit him in the README.

---

## Checklist

**Art, 56 files plus 6 optional:** Thornwood 46 (7 ground, 7 trees, 9 props, 10 enemies, 5 characters, 6 effects, 2 icons; includes `tw_stream.png`, marked later) · Gear 1 (+4 optional) · Trophy Hall 2 · Cottage 7 · Equipment 2 optional.

**Sound:** 29 effects + 6 new Thornwood sounds + 9 music tracks, all optional.


## Locally integrated art updates — November 27, 2026

- Completed The Kindling Road art set: all eleven requested PNG files, 156 cells/poses, with sources/prompts and a reproducible packing script. See `assets/kindling_road/README.md` and `manifest.json`.
- Added fifteen distinct ordinary weapon grade icons. See `assets/weapon_variants/README.md`; Equipment and dungeon drops share the grade-aware resolver.
- The expanded local asset validator now covers 282 PNG sheets/slices and 1,826 visible cells, including UI resolution variants.


### Seed of Sorrow and requested follow-ups completed

- All 30 requested Seed of Sorrow PNGs generated separately and packed with 182 visible states/poses, manifests, sources, prompts and validation.
- Added Milo's missing portrait; checked the 23 story speakers.
- Added the Plague Bloater death atlas, gift icon and bag icon/inventory.
- Revised the mist barrier with twelve loop/four parting frames, centered the Moonwell, and repaired new-monster movement/attack animation wiring.
- Enlarged Kindling Road scenes to 2400×1800 and clarified the exact available stat-point count.


### Runtime completion and portrait matching

- Added four complete directional forest-enemy defeat sheets and a four-frame Rotheart spore; wired the Boglight's existing defeat burst.
- Regenerated and linked 23 dialogue portrait variants in Old Moss's detailed style, keeping his approved original.
- Added an eight-frame player-following level-up animation and removed the large drawn level-up circle.
- Removed the equipment-button stat-point badge; points remain on the character card and attributes screen.
- `assets/ASSET-COMPLETION.md` records the precise generated additions, sources, prompts and runtime verification.
