# The Thornwood: original art and sound specification
Current artwork status: the requested PNG set has been generated and integrated. `assets/updates/README.md` documents the 62-file library. Subsequent story, portrait and effect additions are recorded in `assets/ASSET-COMPLETION.md`. The tables below retain the original specification and the fallback artwork present when it was written. Optional new audio recordings are still outside this PNG work.


The Thornwood update is fully playable with art the game already has: recoloured enemy sheets, the
game's built-in pixel characters, darkened village props, and drawn shapes. This list is everything the
update should eventually get so it looks finished. Sizes and frame layouts match the existing files, so
new art can drop in with small code changes (noted under each group).

Style: Sire's pixel art, the same palette and outline weight as `assets/art/`. Forest colours lean green
and amber (moss, bark, lantern light), against the Spire's grey and red.

---

## 1. Ground and tiles

| Asset | Size | Notes | Original fallback |
|---|---|---|---|
| Forest floor (grass and moss), seamless | 128 x 128, 2-3 variants | Darker and mossier than the village grass | Village `ground_grass` with a dark green wash |
| Dirt path, seamless | 128 x 128 | Packed earth with roots and leaf litter | Village `ground_dirt`, darkened |
| Path edge blend | 128 x 128 decals | Soft grass-to-dirt edges | Blurred mask in code |
| Clearing floor (sun-dappled moss) | 128 x 128 | Lighter centre of each clearing | Light wash in code |
| Bramble thicket wall | 128 x 128, seamless | For thick forest edges seen from above | Dense baked trees |
| Leaf litter, mushroom and flower decals | 32 x 32, about 8 | Scattered over the floor | Drawn dots and shapes |
| Stream and stepping stones (optional) | 128 x 128 seamless + 64 x 64 stones | Not used yet; for a later area | Not present |

Code: `renderBg()` in `js/thornwood.js`.

## 2. Trees and plants

| Asset | Size | Notes | Original fallback |
|---|---|---|---|
| Forest pine, 3 variants | about 150 x 210 | Darker, taller than the village pine | Village `pine`, darkened |
| Old oak, 2 variants | about 190 x 210 | Gnarled, mossy | Village `tree`, darkened |
| Dead thorn tree | about 150 x 200 | For the cursed areas | Not present |
| The Heart Tree (Heart Glade) | 256 x 320 | Huge, red-veined, the boss's lair | Village `tree` at 280 px wide, tinted red |
| Brambles and bushes, 3 variants | about 96 x 64 | Edge dressing | Not present |
| Fallen log, 2 variants | about 128 x 48 | Old Road dressing | Not present |
| Stumps | about 64 x 48 | | Village `stump`, darkened |

Code: `vdraw()` calls and the deep-forest bake in `renderBg()`.

## 3. Places and props

| Asset | Size | Notes | Original fallback |
|---|---|---|---|
| Hunter's Lodge building | 192 x 192 | Half-ruined log lodge, smoking chimney | Village `shed` + `chimney`, darkened |
| Pelt drying rack | 64 x 64 | Beside the lodge | Drawn shapes |
| Bandit tents, 3 colours | 96 x 96 | Patched canvas | Drawn triangles |
| Bandit barricade / stakes | 128 x 64 | Camp edge | Not present |
| Shrine standing stones, 2 variants | 64 x 96 | Mossy, carved | Village `stone_wall`, darkened |
| Shrine altar, cursed and cleansed | 96 x 64, 2 frames | Green glow, then gold | Drawn shapes |
| Wall of thorns (Heart Glade gate) | 144 x 96, 3-frame sway + 4-frame "parting" | Blocks the glade until the story opens it | Drawn vines |
| West gate arch in Thornwick, open and overgrown | 96 x 128, 2 frames | Fallen-log arch on the village's west edge | Drawn posts and log |
| Signposts, 2 | 64 x 64 | "Lodge" and "Thornwick" | Drawn signs |
| Campfire | | Already exists (`campfire.png`) | Reused |

## 4. Enemies

Same layout as the existing enemy sheets: 4 rows (facing down, left, right, up) by 3 columns
(idle, step, attack wind-up), transparent background, feet at the bottom centre.

| Enemy | Cell | Extra frames | Original fallback |
|---|---|---|---|
| Thorn Wolf | 64 x 64 | Lunge pose | Ghoul sheet, grey-brown |
| Wolf Alpha | 96 x 96 | Howl (2 frames) | Ghoul sheet, large, pale |
| Bramble Crawler | 64 x 64 | Bite | Ghoul sheet, green, low |
| Bandit Cutthroat | 64 x 96 | Knife throw, sidestep | Built-in pixel character |
| Bandit Bowman | 64 x 96 | Draw and loose | Built-in pixel character + drawn bow |
| Hollow Bandit | 64 x 96 | Enraged glow variant | Built-in pixel character, green skin |
| Cursed Root | 64 x 96 | 4-frame pulse, break | Drawn roots |
| Rotwood Treant | 128 x 160 | Slam, root summon | Brute sheet, green-brown |
| Teo, half-thorned | 64 x 96 | Slash, throw | Built-in pixel character |
| Old Mother Briar (boss) | 128 x 160 | Volley, ring, summon, rooting roar; 3 phase looks | Hexmother sheet, green |

Code: the `SKIN` table in `js/thornwood.js`. Point an entry at a new sheet (file, cell size, scale) to
replace a placeholder.

## 5. Characters

Same layout as the villager sheets in `assets/art/` (64 x 96 cells, 3 walking frames by 4 directions),
plus one 72 x 72 dialogue portrait each, added to `portraits.png`.

| Character | Look | Original fallback |
|---|---|---|
| Wenna the Trapper | Green hunting coat, fur cape, long auburn hair | Built-in pixel character |
| Brother Aldous | Cream pilgrim robes, hood, gold trim | Built-in pixel character |
| Teo (cursed, in the glade) | Mira's red hair, ragged coat, green eyes and thorns | Built-in pixel character |
| Teo (home in Thornwick) | Same, healed, with green scars on his hands | Built-in pixel character |

Code: new names need adding to `NPC_ART` and `NPC_ART_NAMES` in `js/game.js`, and to the portrait list
in `js/expansion_art.js`.

## 6. Projectiles and effects

| Asset | Size | Notes | Original fallback |
|---|---|---|---|
| Throwing knife | 32 x 32 | Spinning, add to `projectiles.png` | Drawn line |
| Thorn spike projectile | 32 x 32 | Add to `projectiles.png` | Drawn spike |
| Ground spikes erupting | 64 x 64, 4 frames | With a warning ring | Drawn ring and spikes |
| Rooted vines on the knight | 64 x 64, 4 frames | Loop, then snap | Drawn vines |
| Howl shockwave | 128 x 64, 4 frames | Wolf Alpha | Particle burst |
| Briar's rooting ring | 128 x 64, 4 frames | Flashes before she roots you | Drawn flashing ring |
| Wolfbane blade glow | 32 x 32, 4 frames | On the knight's swing | Floating text only |

## 7. Icons

| Asset | Size | Notes | Original fallback |
|---|---|---|---|
| Wolf-Fang Charm (relic) | 32 x 32 | `relics.png` is full (14); needs a third row | Coloured gem |
| Briarheart Mail (gear) | 12 x 12 pixel icon or 32 x 32 | Unique heirloom armor | Thornguard icon |
| Wolfbane oil | 32 x 32 | Wenna's shop, Equipment "Carried" | Not shown |
| Fur lining | 32 x 32 | Wenna's shop | Not shown |
| Wolf Pelt Rug | 96 x 96 furniture + ledger icon | Cottage upgrade | Drawn pelt |
| Teo's satchel, letter, flask | 32 x 32 each | Story items | Text only |
| Trophy shields for the 6 new trophies | | Uses the existing drawn shields | Drawn shields |

## 8. Sound and music

| Sound | Original fallback |
|---|---|
| Wolf howl | The game's "wave" sound |
| Knife throw | The "shoot" sound |
| Bramble root snare | None |
| Treant slam | The "slam" sound |
| Old Mother Briar's roar and phase change | The "slam" sound |
| Forest ambience loop (wind, birds by day, crickets at night) | None |
| Thornwood music track | The Spire's music |

---

## Optional, later

- A small world map at the west gate that shows the Spire and the Thornwood as places to choose between.
- Weather in the woods (rain, mist) to vary forays.
- A Wenna camp interior with her shop counter.
