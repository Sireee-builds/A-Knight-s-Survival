# Archived character outfits and held weapons

The user chose to restore the full original knight animation set. This folder is retained as an art archive; `js/hero_equipment.js` and `js/hero_grips.js` are no longer loaded. Gameplay and Equipment use the original knight identity with the integrated weapon-specific animation library in `assets/equipped_knight/`. The following documents the archived implementation.

The 21 PNG files in this folder come from individual built-in image generation calls. Originals and exact prompts are retained as `assets/incoming/hero-*.png` and matching `*-prompt.txt` files. Runtime loading is entirely local.

Six outfits each have three separate 12-pose sheets: `beginner`, `plate`, `heavy`, `leather`, `robe`, and `thorn`, with `walk`, `attack`, and `roll` states. Cells are 128×128; columns are the three poses, rows face down, left, right, up. Feet share anchor (64,116). A common scale per sheet preserves pose proportions; action sheets match the standing sheet's opaque body area. Runtime scale is 0.7, matching the existing character height.

Unforged default armor uses beginner clothes: linen shirt, burgundy scarf, moss trousers and boots. Forge upgrades show plate; found or named armor selects its corresponding family. Existing saves and mechanical stats are retained. The Equipment preview uses the same body and weapon renderer as the game.

Weapons use the actual generated gear art. `held_dagger.png` and `held_raven_dagger.png` are separate generated single blades for natural two-hand attachment. `grips.json` and `js/hero_grips.js` record 144 palm positions measured from the shipped walking/attack frames. `tools/build_hero_grips.py` regenerates the table and `docs/hero-grip-review.png` for review. The weapon hilt follows the exact displayed body frame; the palm renders over the grip. Hidden far hands remain behind the body. Spin pivots around the palm; rolling stows the weapon. The old fixed offsets and independently drifting swing translation are removed.

`beginner_clothes.png` supplies the matching equipment icon. `manifest.json` records dimensions and source provenance. Packing uses nearest-neighbor resizing and binary alpha; no cloud image service is used during play.
