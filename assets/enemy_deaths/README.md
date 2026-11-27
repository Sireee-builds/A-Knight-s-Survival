# Enemy defeat artwork

`bloater_death.png` is a generated six-pose, four-direction 96px atlas: recoil, buckling, collapse/swell, poison puff, dissipating wisps and final wisps. The local source and exact prompts are `assets/incoming/bloater-death.png` and `bloater-death-prompt.txt`. `tools/pack_bloater_death.py` reproduces its binary-alpha game sheet.

`js/enemy_deaths.js` adds only visual records. Ordinary lethal hits reach the burst frame at the existing 550ms poison release; self-detonation starts at the burst frame. Dead living poses are suppressed, visuals expire after one second, and leaving the scene clears them. XP, loot, kill counts, damage and poison-cloud rules remain in their existing modules. Browser checks confirm one kill and one poison cloud.

## Forest additions

Four new individually generated six-pose, four-direction atlases add 96 collapse frames: `drowned_death.png`, `mire_death.png`, `hunter_death.png` and `rotheart_death.png`. They preserve the living character designs and use one shared scale per sheet, matched to the living first pose, with a stable ground-contact anchor. `tools/pack_completion_art.py` reproduces them from `assets/incoming/completion-NAME-death.png`; the exact prompts are beside the sources. Manifest entries record the cell, source, bounds, baseline and duration.

`js/enemy_deaths.js` plays the sequences once after the original kill logic, fades the last pose, suppresses living dead sprites, and clears visual records on expiry/scene change. The Boglight uses the four already-generated burst cells in its original atlas when defeated. The Rotheart's spores use the four generated rotating seed pods in `assets/seed_of_sorrow/rotheart_spore.png`, with the source/prompt in `assets/incoming/completion-spore*` and metadata in `completion-manifest.json`.

`assets/qa/completion-art-checks.json` verifies each new defeat sequence, once-only kill counting, expiry and all four spore frames. Existing damage, XP, loot, poison, boss rewards and story outcomes are owned by their original modules.
