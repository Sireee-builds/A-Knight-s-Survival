# Task: art for "The Seed of Sorrow" (the bigger Thornwood)

The Thornwood is growing from 2400 x 2400 to **3600 x 3000** world units, with four new regions and a second story that follows "The Briar's Due". Claude is building the map, story and code in `js/thornwood.js` and the new `js/thornwood_seed.js` **right now**.

**This task is art only.** Make, pack and validate the files below into **`assets/seed_of_sorrow/`**, with a `manifest.json` and a packing script in `tools/` like the other sets. **Do not edit `js/thornwood.js` or `js/thornwood_seed.js`**: the code already looks for these exact file names and uses each one as soon as it exists, with placeholders until then.

Style: the usual Ravenmoor style line, plus the forest palette (deep moss greens, bark browns, amber lantern light). The **Mistfen** leans cold blue-green and grey fog, and the **Moonwell** pale silver-blue moonlight. Same scale, outline weight and binary transparency as `assets/updates/`.

## The new map, so the art fits

```
 Shrine ··········· Heart Glade ·········· [NEW] Ruined Watchtower (NE)
   │                     │                          │
 Wolf Hollow ─── Hunter's Lodge ─── Bandit Camp ─── [NEW] Mistfen Marsh (E)
                         │                          │
                     Trailhead ─────────── [NEW] Stag Ridge (SE)
                         │                          │
                    (Thornwick)            [NEW] The Moonwell (far SE, finale)
```

| Region | Mood | Key things there |
|---|---|---|
| **Mistfen Marsh** | Cold, foggy, still water, reeds, bog lights | Old Moss's stilt hut, black pools, moonpetal plants |
| **Ruined Watchtower** | An old Thornwick outpost, broken stone, bandit leftovers | A collapsed tower, scattered stones, a watch-log on a desk |
| **Stag Ridge** | Rocky high ground, bones, antlers, wolf dens | Boulders, an antler skull totem, the Antlered Hunter |
| **The Moonwell** | An ancient pilgrim spring in a ring of standing stones | The well itself (dormant, then cleansed), a mist wall on the road |

## Characters (64 x 96 cells, 3 walking frames x 4 rows: down, left, right, up)

| File | Who | Notes |
|---|---|---|
| `npc_moss.png` | **Old Moss**, the marsh hermit | Hunched old man, a shawl of moss and reeds, a crooked staff hung with tiny bottles and a lantern |
| `npc_bram.png` | **Bram**, Wenna's partner, freed | Lean weathered trapper, green-brown leathers, a fur hood, healed antler-shaped scars on his forearms |
| `portrait_moss.png` | Old Moss | 96 x 96, head and shoulders, like the other portraits |
| `portrait_bram.png` | Bram, freed | 96 x 96 |
| `portrait_hunter.png` | The Antlered Hunter (Bram, cursed) | 96 x 96, the antler mask, eyes glowing green through it |

## Foes (same layout as the Thornwood foes: 3 columns idle/step/wind-up x 4 rows, extra rows below)

| File | Cell | Extra rows | Behaviour the art must show |
|---|---|---|---|
| `boglight.png` | 48 x 48 | Row 5: 4-frame swell-and-burst | A floating marsh light that drifts close, swells, and bursts in a sickly green flash |
| `drowned_bandit.png` | 64 x 96 | Row 5: heavy overhead blow (3) | A bandit dragged up from the bog: sodden, weed-draped, pale blue-grey skin, slow and heavy |
| `mire_crawler.png` | 64 x 64 | Row 5: rise from the water (3), Row 6: bite (3) | A bramble crawler that hides under the water; only its eyes and ripples show while it moves |
| `antlered_hunter.png` | 128 x 160 | Row 5: spear throw, charge, howl (1 each); Row 6: summon stag spirit (3); Rows 7-8: phase 2 idle and step (3 each, antlers burning green) | The boss: Bram, cursed. A tall hunter in a stag-skull mask with great branching antlers, a wolf-pelt cloak, a thorn-tipped hunting spear |
| `stag_spirit.png` | 128 x 96 | 1 row of 4 (a charging gallop) | A translucent green spectral stag that charges once across the arena, then fades |
| `rotheart.png` | 128 x 160 | Row 5: slam (3), Row 6: spore burst (3) | The Moonwell's final foe: a swollen heart of black roots and purple rot, pulsing |

## Props and places

| File | Size | Frames | Notes |
|---|---|---|---|
| `moss_hut.png` | about 192 x 192 | 1 | A small hut on stilts over black water, a reed roof, hanging lanterns, bottles in the window |
| `marsh_pool.png` | 128 x 128 | 1, seamless | Dark still marsh water with lily pads and reflections, tiles edge to edge |
| `marsh_edge.png` | 128 x 128 | 4 (top, bottom, left, right edge) | Soft mud-and-reed banks where marsh water meets moss, like `tw_path_edge.png` |
| `reeds.png` | about 64 x 80 | 3 variants | Clumps of cattails and reeds standing in water |
| `moonpetal.png` | 48 x 48 | 3 (closed bud by day, open by night, picked stem) | A pale silver-blue flower that glows faintly when open |
| `fog.png` | 256 x 128 | 1, soft-edged | A drifting fog bank to layer over the marsh (semi-transparent is fine here) |
| `watchtower.png` | about 192 x 256 | 1 | A collapsed round stone watchtower, the top broken off, a faded Thornwick banner with the raven |
| `ruin_stones.png` | 64 x 64 | 4 variants | Fallen masonry blocks and broken wall pieces |
| `watch_desk.png` | 64 x 48 | 1 | A rotting desk with an open logbook and a guttered candle |
| `ridge_rocks.png` | about 128 x 96 | 3 variants | Large grey boulders with moss and lichen |
| `antler_totem.png` | about 64 x 112 | 1 | A post crowned with a stag skull and antlers, tied with feathers and wolf teeth |
| `moonwell.png` | about 192 x 160 | 2 (dormant: dark water, choked with black roots / cleansed: clear silver water, glowing) | An ancient circular stone well with carved pilgrim moons on its rim |
| `moon_stones.png` | 64 x 112 | 2 (dormant / glowing runes) | The standing stones in a ring around the Moonwell |
| `mist_wall.png` | 192 x 128 | 4 (looping drift) + 4 (parting) in 2 rows | A wall of glowing mist that blocks the Moonwell road until the moonpetal lantern parts it |
| `campfire_marker.png` | 32 x 32 | 2 (unlit / lit) | A small fire icon for the forest map and the travel menu |

## Items and icons (32 x 32 unless noted)

| File | Frames | Notes |
|---|---|---|
| `seed_items.png` | 6 in a row | 1 the **Black Seed** (a pulsing black seed with red veins); 2 a **moonpetal**; 3 the **Moonpetal Lantern** (a small lantern with a petal glowing inside); 4 **Bram's token** (a carved wooden antler on a cord); 5 the **watch-log**; 6 **Moonwell water** in a small vial |
| `seed_relic.png` | 1 | The new relic, **Moonwell Tear**: a teardrop of silver-blue crystal on a fine chain |
| `bram_knives.png` | 1 | Named gear icon, **Bram's Snare-Knives**: two hooked hunting knives with antler handles |
| `forest_map_frame.png` | 512 x 384, 1 | An aged parchment map frame for the in-game forest map, with an empty middle and an inked compass rose in a corner |

## Prompts

**npc_moss.png**
> Walk cycle sprite sheet for Old Moss, an ancient marsh hermit: hunched and thin, a long grey beard with moss growing in it, a shawl of reeds and moss, bare muddy feet, a crooked staff hung with tiny glass bottles and a small lantern. 3 walking frames per row, 4 rows facing down, left, right, up.

**npc_bram.png**
> Walk cycle sprite sheet for Bram, a lean weathered trapper in his forties: green-brown leathers, a fur-lined hood pushed back, a short beard, pale healing scars shaped like antler branches on his forearms, a coil of snare wire at his belt. 3 walking frames per row, 4 rows facing down, left, right, up.

**antlered_hunter.png**
> Boss sprite sheet for the Antlered Hunter: a tall cursed hunter wearing a stag-skull mask with huge branching antlers wrapped in thorny vines, eyes glowing green through the mask, a cloak of grey wolf pelts, a long hunting spear tipped with a black thorn. 3 frames per row (idle, step, wind-up), 4 rows facing down, left, right, up. Row 5: throwing the spear, charging head-down with antlers forward, howling with head thrown back. Row 6: 3 frames raising the spear as a green spectral glow gathers. Rows 7 and 8: idle and step frames in phase 2, the antlers burning with green fire.

**boglight.png**
> Sprite sheet for a bog light: a small floating orb of pale green marsh fire with a faint face in it and wisps trailing below. 3 frames per row (idle bob, drift, flicker), 4 rows (it looks the same from every side, vary the wisps). Row 5: 4 frames of it swelling bright and bursting in a ring of green fire.

**drowned_bandit.png**
> Walk sprite sheet for a drowned bandit: a bandit dragged up from the bog, sodden ragged clothes draped with pond weed, pale blue-grey skin, blank white eyes, a rusted heavy cleaver, slow and hunched. 3 frames per row (idle, step, wind-up), 4 rows facing down, left, right, up. Row 5: 3 frames of a heavy overhead blow.

**mire_crawler.png**
> Sprite sheet for a mire crawler: a creature of tangled thorny brambles and black mud, low to the ground. 3 frames per row (idle, step, wind-up), 4 rows facing down, left, right, up. Row 5: 3 frames of it rising out of dark water in a splash. Row 6: 3 frames biting.

**stag_spirit.png**
> Four frames of a galloping spectral stag in a row, side view, translucent glowing green with branching antlers of light and a trail of green mist.

**rotheart.png**
> Boss sprite sheet for the Rotheart: a huge swollen heart made of black roots and purple rot, pulsing, with root-legs dragging it along and glowing purple cracks. 3 frames per row (idle pulse, crawl, wind-up), 4 rows facing down, left, right, up. Row 5: 3 frames slamming its root-arms down. Row 6: 3 frames bursting a cloud of purple spores.

**moss_hut.png**
> One small hermit's hut on wooden stilts over black marsh water, top-down three-quarter view: a reed-thatched roof, a crooked chimney with a thread of smoke, hanging glass lanterns, bottles and herbs in the window, a short plank walkway to the bank.

**moonpetal.png**
> Three frames of the same small glowing marsh flower in a row: 1 a closed pale bud by day; 2 fully open at night, silver-blue petals glowing softly; 3 just the green stem after the flower is picked.

**watchtower.png**
> One ruined round stone watchtower, top-down three-quarter view: the upper half collapsed into rubble at its base, ivy climbing the stones, an arrow-slit window, a tattered faded banner showing a black raven hanging from a pole.

**moonwell.png**
> Two frames of the same ancient circular stone well, top-down three-quarter view, with carved crescent moons around its rim: frame 1 dormant, the water black and choked with thorny black roots; frame 2 cleansed, the water clear and glowing silver-blue, the roots gone, small motes of light rising.

**mist_wall.png**
> A wide wall of glowing pale-blue mist blocking a forest path, 4 frames per row, 2 rows. Row 1: four frames of the mist slowly drifting and curling. Row 2: four frames of the mist parting in the middle and thinning away, ending with a clear gap.

**seed_items.png**
> Six small item icons in a row, each centred in its own square cell: 1 a black seed the size of a plum with pulsing red veins; 2 a single glowing silver-blue flower; 3 a small brass lantern with a glowing flower inside instead of a flame; 4 a carved wooden antler charm on a leather cord; 5 a battered leather logbook with a raven stamped on the cover; 6 a small glass vial of glowing silver water.

**seed_relic.png**
> One magical relic icon, centred with space around it: a teardrop of silver-blue crystal on a fine silver chain, glowing softly from inside.

**bram_knives.png**
> One equipment icon: a crossed pair of curved hooked hunting knives with antler-bone handles wrapped in leather.

## Sound (optional, `assets/audio/`, see `ASSETS-NEEDED-UPDATES.md` for the format)

`marsh_ambience` (frogs, dripping, wind in reeds), `boglight_burst`, `hunter_howl`, `stag_charge`, `moonwell_chime` (for the cleansing), music track `moonwell` (calm and hopeful, for after the cleansing).

## Handing back

- Every file listed, packed into `assets/seed_of_sorrow/` with frame bounds in `manifest.json`, sources and prompts in `assets/incoming/`.
- Run the packing validator; no console errors when the game loads.
- Don't commit or push; the owner approves pushes. Claude will hook the files into the map.
