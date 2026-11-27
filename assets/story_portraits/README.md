# Dialogue portraits

Twenty-three individually generated replacement portraits match the detailed natural-proportion rendering of the approved Old Moss portrait. The original Old Moss image remains active. The set covers nine original villagers, Wenna, Aldous, cursed and healed Teo, five Eastward residents, Milo, Edda, Rook, Bram and the Antlered Hunter.

The new files are `portrait_NAME_v2.png`. Each is a 192px transparent square with a 180px maximum figure, fixed margins, hard alpha and at most 96 palette colors. Existing portrait files are retained. `catalog-v2.json` and the generated `js/portrait_catalog.js` contain the live paths. `js/story_portraits.js` selects aliases and Teo's story state, resolves Bram's narration, and hides portraits for non-speaker narration.

Full built-in image_gen originals and exact prompts are `assets/incoming/portrait-v2-NAME.png` and `portrait-v2-NAME-prompt.txt`. `reference-roster.json` records the older identity references; every new portrait uses `assets/seed_of_sorrow/portrait_moss.png` as its style reference. Healed Teo also uses the new cursed portrait to preserve the same face. `tools/pack_story_portraits_v2.py` reproduces the shipping files and catalog using nearest-neighbor resizing, alpha normalization and palette reduction.

Browser verification: all 23 variants resolve, speaker aliases work, Old Moss stays original, narration resets the image, and dialogue fits desktop/mobile. See `assets/qa/portrait-v2-checks.json`.
