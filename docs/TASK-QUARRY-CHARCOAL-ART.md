# Task: art for the Quarry Camp and the Charcoal Pits (The Kindling Road)

Chapter 3 is one open map (3200 x 3000 world units) built by `buildRoad()` in `js/eastward_rescue.js`. Its logic is finished and tested. This task is **art only**: give these two places their own look and hook each file in. Keep the story, quest state, walls and saving logic as they are.

Put the new art on the `codex/generated-assets` branch. The owner has Claude bring it into the game afterwards.

## The two places, so the art fits

| Place | Centre (world) | What happens there |
|---|---|---|
| **Quarry Camp** | x 1900, y 560 (clearing radius 320) | Rook's hideout in an old stone quarry, north of the river. Milo's cage stands at x 1900, y 330. Five waves of bandits, then the boss fight with Rook. The biggest fight in Chapter 3. |
| **Charcoal Pits** | x 1650, y 2730 (clearing radius 220) | The second bandit camp, south of the crossroads. Three waves, led by Soot-Hand Mabry. Milo's red scarf is found here on a sack of charcoal. |

## What they use now

| Place | Where in the code | Used now |
|---|---|---|
| Quarry ground | `renderBg()`: a pale radial tint at 1900, 560 | Forest floor with a grey wash, no rock |
| Quarry edges | `buildRoad()`: six `tw_stones` at the rim (1640,420 · 2160,420 · 1620,700 · 2180,700 · 1760,260 · 2050,260) | Thornwood standing stones |
| Quarry tents | `buildRoad()`: two `tw_tents` at 1720,500 and 2080,500 | Thornwood tents |
| Quarry fire | `TW.campfire(1900,660)` | Thornwood campfire |
| Charcoal pits | `buildRoad()`: three pits at 1500,2620 · 1800,2620 · 1640,2860 | Code-drawn black ovals with an orange glow and grey smoke dots |
| Pits ground | `renderBg()`: a dark soot tint at 1650, 2730 | Forest floor with a dark wash |

## Files to make

Use the usual Ravenmoor style line (top-down three-quarter view, crisp pixel art, dark outlines) and the forest palette, at the same scale as the Thornwood art. Save sources and prompts in `assets/incoming/`, pack into **`assets/kindling_road/`** next to the existing files, add them to its `manifest.json`, and add a packing script in `tools/` like the other sets.

### Quarry Camp

| File | Cell | Frames | Notes |
|---|---|---|---|
| `quarry_floor.png` | 128 x 128 | 2 (seamless tiles) | Pale cut-stone and gravel ground; must tile with itself and blend into forest grass at the edge |
| `quarry_cliff.png` | 192 x 160 | 3 (straight, inner corner, outer corner) | A pale grey rock face with chisel marks, seen from above; rings the north side of the camp behind the cage |
| `quarry_rocks.png` | 96 x 80 | 4 | Loose boulders and rubble heaps to replace the standing stones on the rim |
| `quarry_blocks.png` | 96 x 80 | 3 | Stacks of cut stone blocks, one with a mallet and chisel on top |
| `quarry_winch.png` | 128 x 160 | 1 | A wooden hoist / crane frame with a rope and a hanging stone block |
| `rook_tent.png` | 160 x 128 | 1 | Rook's large command tent: faded blue canvas, a torn watch banner with a black raven on a pole |

### Charcoal Pits

| File | Cell | Frames | Notes |
|---|---|---|---|
| `charcoal_kiln.png` | 96 x 96 | 4 (smouldering loop) | A low earth-covered mound kiln, glowing cracks and vent holes; the four frames make the embers pulse |
| `charcoal_smoke.png` | 48 x 64 | 6 (rising loop) | A thin grey smoke plume, drawn above each kiln |
| `charcoal_props.png` | 64 x 64 | 4 | Charcoal sacks, a raked pile of black charcoal, a long rake and shovel, a stack of cut logs |
| `soot_ground.png` | 128 x 128 | 1 (seamless tile) | Black ash and soot ground with scattered charcoal chips |

### Prompts

**quarry_floor.png**
> Two seamless top-down ground tiles for an old stone quarry floor: pale grey cut stone, chips and gravel, faint chisel scratches, a few tufts of dry grass in the cracks. Muted, slightly warm greys. Each tile must repeat seamlessly.

**quarry_cliff.png**
> Three pieces of a pale grey quarry rock wall seen from top-down three-quarter view: 1 a straight cliff face with vertical chisel marks and ledges, 2 an inner corner, 3 an outer corner. Moss and ivy at the top edge, rubble at the foot. Pieces must join edge to edge.

**quarry_rocks.png**
> Four separate boulder and rubble heaps of pale grey quarry stone, each in its own cell: a large split boulder, a pile of broken stone, two leaning slabs, a low heap with a broken wooden wedge.

**quarry_blocks.png**
> Three stacks of rough-cut rectangular stone blocks, each in its own cell: a neat stack of four, a toppled stack, and a stack with an iron mallet and chisel resting on top.

**quarry_winch.png**
> A wooden quarry hoist seen from top-down three-quarter view: an A-frame of weathered timber with a pulley, a coiled rope and a rough stone block hanging from a hook. One object, centered.

**rook_tent.png**
> A large bandit leader's tent seen from top-down three-quarter view: faded, almost white blue canvas patched in places, guy ropes and stakes, a pole beside it flying a torn Thornwick watch banner with a small black raven. A crate and a bedroll at the entrance.

**charcoal_kiln.png**
> Four looping frames of a charcoal burner's mound kiln seen from top-down three-quarter view: a low dome of earth and turf over stacked wood, small vent holes and cracks glowing orange, the glow brightening and dimming across the frames. Dark soil, a few logs around the base.

**charcoal_smoke.png**
> Six looping frames of a thin plume of grey smoke rising and curling, semi-transparent, drawn to sit above a kiln.

**charcoal_props.png**
> Four small charcoal-camp props, each in its own cell: tied sacks of charcoal, a raked pile of black charcoal lumps, a long wooden rake crossed with a shovel, a stack of cut logs.

**soot_ground.png**
> One seamless top-down ground tile of black ash and soot with scattered charcoal chips and a few grey ash flecks, blending to dark forest soil.

## Hooking it in (all in `js/eastward_rescue.js` unless noted)

- **Register** each sheet in `js/kindling_art.js`, in its `specs` list, so it becomes `UPDATE_ART` art named `kindling_<file>`.
- **Quarry ground:** in `renderBg()`, replace the pale radial tint with `quarry_floor.png` tiles inside the quarry clearing, faded at the edge. Do the same with `soot_ground.png` for the Charcoal Pits tint.
- **Quarry cliff, rocks, blocks, winch, tent:** in `buildRoad()`, replace the six `tw_stones` with rocks and blocks, ring the north edge behind the cage with cliff pieces, add the winch to one side, and draw `rook_tent.png` in place of the larger of the two `tw_tents`. Every solid object needs a wall rectangle at its base, like the existing `solid(x-28,y-12,56,12)` calls. **Leave a clear path to the cage (1900, 330) and keep the open ground where the waves and Rook fight.**
- **Charcoal kilns:** replace the code-drawn ovals at 1500,2620 · 1800,2620 · 1640,2860 with `charcoal_kiln.png` (animated by `G.time`) and `charcoal_smoke.png` above each; keep their existing wall rectangles. Scatter `charcoal_props.png` around the camp, each with a small wall at its base.
- **Keep fallbacks:** if a file is missing, the current drawing must still show (`if(!UPDATE_ART.draw(...)) { old drawing }`).

## Check before handing back

- Clear all three camps, find the three clues, cross the bridge, beat the five quarry waves and Rook (both endings), and walk Milo home. `SAVE.eastward.path` must behave as before.
- Milo's cage can be reached and opened; no new wall blocks the quarry road, the cage or the camp clue spots.
- Save and reload inside each place: everything is drawn again and no foe gets stuck in a new wall.
- No console errors, and the frame rate in both places stays smooth.

Don't commit to main or push; the owner approves pushes.
