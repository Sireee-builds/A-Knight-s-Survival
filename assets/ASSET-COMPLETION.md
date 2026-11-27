# Artwork completion and verification

The three recent art checklists have matching shipping PNG files. `completion-audit.json` records every referenced filename and its local path. Required originals and prompts for the recent additions are present. Optional sound/music recordings remain outside this PNG artwork work; the local synthesized audio is retained.

This completion pass adds 29 individually generated PNG files containing 131 visible frames:

- 23 dialogue portraits in the approved Old Moss style, including separate cursed/healed Teo portraits. All are linked to their speakers; Old Moss's approved original stays active.
- Four six-pose, four-direction collapse atlases for the Drowned Bandit, Mire Crawler, Antlered Hunter and Rotheart: 96 frames.
- Four rotating Rotheart spore frames, replacing the drawn glowing-circle projectile.
- Eight level-up frames, replacing the short sprite/large drawn circle combination. The effect follows the player's feet, plays once and clears. Reduced-motion mode uses a quiet short pose.

Boglights also use their existing four burst frames when defeated. The equipment-button point badge is removed; the character card and attributes screen still show available points.

## Sources, prompts and packing

Artwork was generated with the built-in image_gen tool, one asset file at a time. Full generated sources and exact prompts are in `assets/incoming/`:

- `portrait-v2-NAME.png` and `portrait-v2-NAME-prompt.txt`
- `completion-NAME-death.png` and `completion-NAME-death-prompt.txt`
- `completion-spore.png` and `completion-spore-prompt.txt`
- `levelup-v2.png` and `levelup-v2-prompt.txt`

Shipping files and metadata are in `assets/story_portraits/`, `assets/enemy_deaths/`, `assets/seed_of_sorrow/` and `assets/features/`. The reproducible scripts are `tools/pack_story_portraits_v2.py`, `tools/pack_completion_art.py` and `tools/pack_levelup_v2.py`. Packing applies shared scales, fixed anchors, nearest-neighbor resizing and hard alpha.

## Checked behavior

`assets/qa/` retains browser reports for all portrait variants and aliases, mobile dialogue, the removed badge, enemy deaths/spores, level-up timing/following/reduced motion, and local save/resume flows. Checked flows returned no JavaScript errors or missing assets. The new level-up test verifies exactly one level and three awarded points, all eight drawn frames, natural expiry, scene cleanup and no duplicate rewards after reload.

`python tools/audit_asset_completion.py` checks checklist filenames and all new source/prompt files. `python tools/validate_polish_assets.py` validates 282 PNG sheets/slices and 1,826 visible cells across the expanded libraries. `python tools/validate_seed_art.py` independently checks the original 30-file Seed of Sorrow brief.

Gameplay, assets and saves run locally. No code was committed, pushed or deployed.
