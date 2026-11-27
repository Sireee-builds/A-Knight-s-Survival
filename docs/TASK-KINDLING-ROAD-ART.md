# Task: art for "The Kindling Road" (Milo's rescue)

The Milo quest is now a four-stop path with new characters. Its logic is finished and tested in `js/eastward_rescue.js`. This task is **art only**: replace the placeholders below and hook each file in. Keep the story, quest state and saving logic as they are.

## The path, so the art fits

| Stop | Scene | What happens |
|---|---|---|
| 0 | **Kindling Wood** | Search 3 glowing clue spots (scarf, kindling, cart ruts); 2 wolves interrupt |
| 1 | **Millbrook Crossing** | River across the middle, Edda's mill on the south bank, bandits bar her bridge |
| 2 | **Quarry Camp** | Rook and two bandits by Milo's cage; spare Rook (badge) or fight him |
| 3 | **Millbrook at dusk** | Same map with a purple dusk wash; wolves ambush on the walk home |

All four scenes are 900 x 700 world units, built by `buildWood()`, `buildMill(dusk)` and `buildCamp()` in `js/eastward_rescue.js`. Characters and props are drawn at the same scale as the Thornwood and Eastward art.

## What uses placeholders now

| Placeholder | Where in the code | Used now |
|---|---|---|
| Edda the Miller | `person(sc,'edda','Edda the Miller',…,EDDA_LOOK,…)` in `buildMill` | Built-in vector figure (`human()`) |
| Rook (camp, then at the north gate if spared) | `person(sc,'rook','Rook',…,ROOK_LOOK,…)` in `buildCamp`; `rookAtGate()` in the village | Built-in vector figure |
| Rook as a foe | `spawnEnemy('cutthroat',…,{elite:true})`, `name:'Rook, the Deserter'`, flag `rook:true` | Bandit Cutthroat sheet |
| Two bandits (before the choice) | `person(sc,'bandit_a'/'bandit_b','Bandit',…,BANDIT_LOOK,…)` | Built-in vector figure |
| The mill | `vspr('shed',230,505,150)` plus a code-drawn water wheel in `buildMill` | Village shed |
| The bridge | Drawn planks over `tw_stream` in `buildMill` | Code-drawn rectangles |
| Clue spots | Soft gold glow at each `CLUES` entry | Glow only, no object |
| Dialogue portraits | None for Edda, Rook or the bandits | No portrait |

## Files to make

Use the usual Ravenmoor style line, plus the forest-palette line for outdoor props. Save sources and prompts in `assets/incoming/`, pack into **`assets/kindling_road/`** with a `manifest.json`, and add a packing script in `tools/` like the other sets.

| File | Cell | Frames | Notes |
|---|---|---|---|
| `npc_edda.png` | 64 x 96 | 3 x 4 (walk, down/left/right/up) | Same layout as the Eastward residents |
| `npc_rook.png` | 64 x 96 | 3 x 4 | Shown in the camp and at the north gate |
| `npc_bandit.png` | 64 x 96 | 3 x 4 | The two camp bandits before the choice |
| `portrait_edda.png`, `portrait_rook.png` | 96 x 96 | 1 each | For the framed dialogue portrait |
| `rook_foe.png` | 64 x 96 | 3 x 4 + row 5: knife throw (2), sidestep (1) | Same layout as `bandit_cutthroat.png` |
| `mill.png` | about 192 x 192 | 1 | The building, without its wheel |
| `mill_wheel.png` | 64 x 64 | 4 (turning loop) | Sits on the mill's right side |
| `mill_bridge.png` | 96 x 112 | 1 | Wooden bridge, seen from above, crossing north to south |
| `road_clues.png` | 32 x 32 | 3 in a row | Scarf, kindling bundle, cart ruts with a button |
| `road_items.png` | 32 x 32 | 2 in a row | Rook's watch badge, Edda's honey cake (for dialogs and icons) |

### Prompts

**npc_edda.png**
> Walk cycle sprite sheet for Edda, a sturdy older woman miller: grey hair in a loose bun, flour-dusted cream apron over a brown work dress, rolled sleeves, kind tired face. 3 walking frames per row, 4 rows facing down, left, right, up.

**npc_rook.png**
> Walk cycle sprite sheet for Rook, a weathered deserter soldier in his forties: short dark beard, a faded, almost white blue watch tabard with a small black raven emblem over worn mail, a dark red travelling cloak, a short sword at his hip. Tired but upright posture. 3 walking frames per row, 4 rows facing down, left, right, up.

**npc_bandit.png**
> Walk cycle sprite sheet for a rough road bandit in patched brown leathers, a dark felt hat and a scarf over the chin, a cudgel at the belt. 3 walking frames per row, 4 rows facing down, left, right, up.

**portrait_edda.png / portrait_rook.png**
> Head-and-shoulders portrait, facing slightly toward the viewer, matching my existing Ravenmoor portraits: [Edda: older woman miller, grey bun, flour on her cheek, warm eyes / Rook: weathered soldier with a short dark beard, faded watch tabard with a black raven, guarded expression]. Plain dark background.

**rook_foe.png**
> Combat sprite sheet for the same Rook (faded blue watch tabard with a black raven, red cloak, short dark beard) fighting with a short sword and a throwing knife. 3 frames per row (idle, step, wind-up), 4 rows facing down, left, right, up. Then a fifth row: 2 frames throwing a knife, 1 frame sidestepping.

**mill.png**
> One small old watermill building seen from top-down three-quarter view: timber walls on a stone base, a mossy shingle roof, a small door with flour sacks stacked beside it, a short wooden race on the right side where a water wheel would sit (leave the wheel out). One building, centered.

**mill_wheel.png**
> Four looping frames of a wooden water wheel turning, seen from the side at a slight angle, dark wet wood with water dripping from the paddles.

**mill_bridge.png**
> A small wooden footbridge seen from directly above, crossing from bottom to top: weathered planks with gaps, a low rope rail on each side, mossy posts at the four corners.

**road_clues.png**
> Three small items in a row, each in its own square cell: 1 a red knitted scarf caught on a thorny twig, a small yellow bee stitched in one corner; 2 a bundle of kindling sticks of equal length tied with white twine; 3 muddy cart-wheel ruts with a small carved wooden bee button lying between them.

**road_items.png**
> Two small item icons in a row: 1 a tarnished silver watchman's badge with a black raven emblem; 2 a round golden honey cake on a cloth, with a drizzle of honey.

## Hooking it in (all in `js/eastward_rescue.js` unless noted)

- **Characters:** register the sheets with `UPDATE_ART.register(...)`, then map names the same way Milo is mapped: `NPC_ART_NAMES['Edda the Miller']='edda'`, `NPC_ART_NAMES.Rook='rook'`, `NPC_ART_NAMES.Bandit='bandit'`, and set `NPC_ART.edda/rook/bandit` to the images. `drawNpc` in `js/game.js` then uses them instead of the vector figure. Keep the `look` objects as the fallback.
- **Portraits:** follow the Eastward pattern (`js/eastward.js`, the `dialog` wrapper that sets `.npcPortrait` for a speaker). Speaker names are `Edda the Miller` and `Rook`.
- **Rook as a foe:** the enemy has `e.rook===true`. Draw it with `rook_foe.png` in the same way `SKIN` / `GENERATED_SKIN` in `js/thornwood.js` handles the cutthroat, only when `e.rook` is set; other cutthroats stay as they are.
- **Mill, wheel, bridge:** replace the `vspr('shed',…)` call and the code-drawn wheel inside the mill prop, and draw `mill_bridge.png` over the planks painted at x 405–495, y 290–394. **Keep the walls as they are:** the river walls, the bridge gap and the toll barricade (`BAR`, found by position) are part of the logic and the save system.
- **Clues:** draw each `road_clues.png` frame at its `CLUES` position while the clue is unfound (`!p.clues.includes(c.id)`), under the existing glow.
- **Items:** optional icons in the Edda and Rook dialogs, like `update_art_ui.js` adds icons to labels.

## Check before handing back

- Play both endings (show the badge / fight) through to "Milo is home". `RUN.miloHome`, `SAVE.eastward.path` and the `BAR` wall must behave as before.
- Save and reload in the middle of Millbrook Crossing: the bridge must still be barred until Edda is spoken to.
- Rook appears at the north gate only after he was spared.
- No console errors. Update `assets/POLISH-README.md` and `ASSETS-NEEDED-UPDATES.md` if you list these assets there.

Don't commit or push; the owner approves pushes.
