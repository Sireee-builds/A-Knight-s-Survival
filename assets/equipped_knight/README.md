# Original-style knight with visible equipped weapons

The original armored knight's identity, blue/steel outfit, burgundy plume and cape are retained. Each equipped weapon is drawn into the complete character frames together with its hands. No inventory icon or separately rotating weapon layer is attached to the player.

The original sword uses the original `assets/hero_atlas.png`. Eight additional weapon appearances each have three separate sheets:

- Spear, twin daggers, warhammer and battle axe.
- Lanternwatch Sabre, Thornwood Pike, Raven's Talons and Hearthbreaker, matching their named equipment art.

Each `_walk.png` supplies standing and two walking steps in all four directions, with that weapon already in hand. Each `_attack.png` supplies its windup, contact and recovery. Each `_roll.png` supplies crouch, tucked tumble and landing, with the weapon held securely. Spin turns through that weapon's directional carrying poses. Hit flashes and dodge afterimages use the same complete equipped character sheets. Switching weapons updates the world and Equipment preview immediately and persists in the existing local save.

There are 24 sheets and 288 frames. Twenty sheets were generated individually with the built-in image tool; four standard attack sheets reuse the previously generated complete knight attacks. Original source PNGs and exact prompts are retained as `assets/incoming/equipped-*`. The four reused source attacks also remain in the older update library.

Cells are 448×384, arranged three columns by four rows (down, left, right, up). The shared boot anchor is (224,288). The larger transparent canvas accommodates long thrusts and slash arcs while keeping the knight's standing/attack body height at 113 native pixels, drawn at the original 0.5 world scale. Roll normalization preserves opaque body mass instead of stretching crouched poses to standing height. `tools/pack_equipped_knight.py` uses shared scaling, boot registration, nearest-neighbor resizing and binary alpha; it draws no replacement artwork.

`js/equipped_knight.js` selects these complete sheets from the worn weapon or named pattern. `js/game.js` retains the original timing, movement, attack, roll and Spin behavior. Gear stats, items and upgrade progress are unchanged. The rejected detached outfit/weapon renderer remains archived and is not loaded. The game and saves remain local, with no cloud calls during gameplay.
