# Dedicated equipped knight Spin

Nine individually generated complete-character sprite sheets, one for each weapon appearance: `sword.png`, `spear.png`, `daggers.png`, `hammer.png`, `axe.png`, `lantern_sabre.png`, `thorn_pike.png`, `raven_talons.png`, `hearthbreaker.png`.

Each PNG is a 4×2 atlas of eight distinct 45-degree turning attack poses: down, down-left, left, up-left, up, up-right, right, down-right. Cells are 448×384 with a fixed foot anchor at (224,288), drawn at half scale. A shared scale matches the original knight's body height; transparent gutters allow long weapons and cape follow-through. The weapon is generated in the character's hands in every frame. No inventory icon or detached weapon layer is drawn.

`js/hero_spin.js` selects the sheet by equipped weapon, offsets the first pose to the initial facing, and advances through the eight poses over the existing 0.55-second skill. Damage, projectile interception, cooldown and roll priority retain their existing gameplay logic. Hit flashes use the matching white-mask frames. Player saves retain skill duration, phase and starting facing. The old carrying-pose spin and plain oval effect are replaced.

The built-in image generator produced each source separately. All nine exact prompts are saved at `assets/incoming/spin-<weapon>-prompt.txt`, and raw outputs at `assets/incoming/spin-<weapon>.png`. `manifest.json` records each shipping sheet, its dimensions, body scale, source and frame bounds. `tools/pack_hero_spin.py` reproduces normalization and removes disconnected generation debris from transparent gutters. Sources and shipping assets live in the local game folder; gameplay makes no image-service calls.
