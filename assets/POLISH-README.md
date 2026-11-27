# Cottage, dungeon, tavern and UI artwork

All runtime PNGs are stored in this local game folder. New artwork was made with the built-in image_gen tool, one asset file per call. Full generated originals and prompts are retained in `assets/incoming/`. UI sheets for existing objects were repacked from their original high-resolution generated sources, rather than enlarged from the small game sprites.

## Local integration

- `assets/cottage/`: animated stone hearth, two-row trophy backing, bookcase and firewood. The ledger remains 52 world units wide; only its candle flame moves. Fireplace masonry, logs and grate stay fixed while flames and embers animate.
- `assets/ui/`: 96px equipment, relic, attribute, blessing, ability, potion and trophy cells; 64px default forge-tier gems; a generated Spin icon; a 192px victory crest.
- `assets/dungeon/`: three physical stone inlays, six-frame spinning crowns and six-frame iron-shard shimmer. The shard silhouette remains fixed. Pickup values, magnet behavior and collection rules are unchanged.
- `assets/features/`: cinder trail, Heartstone/ballista action icons, tavern bar, color table, color dice, bone dice, mugs, stools, dizzy stars, sign and three-state wood/brass button frames.
- `assets/updates/trophy_icons.png`: the original 22 trophy emblems are preserved. Cell 22 is Legend of Thornwick; cell 23 stays empty. Both the room wall and Trophy Hall display 23 trophies across two rows.

The level-50 trophy awards 300 crowns once, including existing level-50 saves. The user's level cap, soft cap and enemy scaling are preserved. General combat warning indicators remain disabled.

## The Drowsy Wyvern

Enter the village tavern and approach Tobin's bar to order, or the felt table to play with rotating adult villagers. House ale costs 8 crowns, cider costs 12, and water is free. Drinks cause temporary gentle sway and a slight movement slowdown in peaceful areas; water clears the effect. The existing stew, rumor and villager friendship menus remain available.

Color game: choose one of six colors and wager 5, 10, 25, half your purse, all your whole crowns, or a custom positive whole-crown amount. Three matching-color dice are rolled. Zero matches loses the stake; one, two or three matches returns the stake plus one, two or three stakes in profit. High & low: predict a total of 3–10 or 11–18 on three ordinary dice. A correct call returns the stake plus one stake in profit. NPCs make their own wagers and maintain saved table purses. A paid roll is saved before its animation and settles once even after reloading.

## Results and accessibility

Victory has its own generated crest and prominent loot totals. Defeat, retreat and Thornwood-return screens retain their own text and navigation. The combat HUD uses illustrated icons, readable stack counts and a Spin recharge meter. Small-screen layouts separate the character card, purse and status panel. Menus scroll inside the screen; keyboard focus is visible. Reduced-motion preferences hold nonessential sprite motion steady.

## Validation

`assets/polish-validation.json` checks all 282 PNG sheets and shared UI slices in the expanded libraries: dimensions, nonempty cells, binary alpha, fixed fireplace structure, stable shard silhouettes and compatibility of the original trophy cells. Its frame total includes alternate UI resolutions of the same artwork.

Browser checks cover the cottage, Equipment and level-50 unlocks, all dungeon acts, loot collection, Bastion choices, drinks, dizziness, game payouts, reload recovery and portrait/landscape result layouts. All browser checks block non-local requests and report no missing assets or JavaScript errors. Artwork generation used the previously authorized cloud generator; gameplay and saving use local files and browser storage.

Packing scripts in `tools/` use Pillow with nearest-neighbor resizing and hard alpha. Individual manifests record source files, frame sizes and grids. No code was committed, pushed or deployed.

## Shared tavern UI theme

`css/ui_theme.css` and `js/ui_theme.js` apply the approved tavern material system to the title, pause menu, Settings/help, NPC dialogue, shops, quests, Equipment, Trophy Hall, blessing/Bastion choices, results and touch controls. Five losslessly cropped frame/wood assets in `assets/ui_theme/` come directly from the approved generated tavern button sheet; `tools/pack_ui_theme.py` reproduces them. Borders use nine-slice rendering in both CSS and the canvas HUD, keeping corners at a fixed scale. Burgundy marks primary or selected actions; disabled controls remain muted. Dynamic dialogue and equipment buttons receive the same skin without replacing their actions. The village clock moves below the location hint on small screens to avoid the level card and purse.


## Eastward and live tavern expansion

See `assets/eastward/README.md` for the 2400×1500 map, five new adult residents (including a married couple), four furnished homes, eight named equipment pieces, generated beehives, redesigned Wyvern exterior and physical-table dice throws. The adult tavern roster includes the new residents.

## Living village, equipment appearance and cottage layouts

See `assets/village_life/README.md` for wandering routines, distinct homes, Milo’s rescue and the cottage arrangement controls. `assets/hero_equipment/README.md` documents the archived outfit experiment. The user chose the original complete knight animations for gameplay and Equipment, so the separate outfit/weapon layer is no longer loaded. The complete updated library has 282 validated PNG sheets/slices and 1,826 visible cells including UI resolution variants.

## Visible equipped weapon animations

`assets/equipped_knight/` contains 24 complete character sheets (288 frames) for eight weapon variants. The original sword retains its original complete atlas. Equipped weapons are visible during standing, walking, attacks, rolls and Spin, and the Equipment preview follows the same selection. Twenty sheets were generated one at a time; four existing complete attacks were repacked at a consistent body scale. The game does not draw detached inventory icons as weapons. See the folder README and manifest for source files and prompts.

## Forest bone piles

The four white geometric placeholders in Wolf Hollow now use the generated shaded `assets/forest/forest_bones.png` sprite at a width of 30 world pixels. They render as stationary ground decorations beneath characters. `assets/forest/manifest.json` records the source and exact prompt; `tools/pack_forest_bones.py` reproduces normalization.


## Teo's natural village walk

The peaceful Teo appearance now uses the newly generated `assets/village_life/teo_walk_v2.png`: four directions with an idle plus eight walking frames each. The replacement preserves his red-brown hair, green eyes, rolled cream sleeves and leather vest. Foot anchors and head centers are normalized at one shared scale, and animation follows traveled distance instead of alternating standing frames. His route, dialogue, quest state and separate cursed/combat artwork stay intact. Source art and prompt are in `assets/incoming/teo-walk-v2*`; the built-in image generator produced the source and `tools/pack_teo_walk.py` normalizes it. Browser checks cover the full village loop, obstacles, idle transitions, all directions and desktop/mobile rendering.


## Recommended quests and complete spin attacks

A new generated roofed noticeboard beside the cottage shed opens a local recommended-quests menu. Existing quest state drives priorities, progress, rewards and directions. `assets/village_life/quest_board.png` and `assets/incoming/quest-board-prompt.txt` contain its artwork and exact built-in generation prompt.

`assets/hero_spin/` adds nine individually generated eight-frame complete knight/weapon spin sheets (72 frames). They replace the carrying-pose spin and procedural oval, follow starting facing, show the equipped weapon in the hands and return to the normal sprite when the skill finishes. The original damage/cooldown logic is preserved. The exact prompt set is `assets/incoming/spin-*-prompt.txt`; provenance and packing details are in `assets/hero_spin/README.md` and its manifest. Browser checks verify all weapons and directions, R input, mobile Spin, combat damage/cooldown, saved animation phase, the board interaction and mobile menu sizing.


## Ordinary weapon grades

Fifteen separately generated 96px icons distinguish Fine, Rare and Heirloom blades, spears, daggers, warhammers and axes. Together with the five original Common icons and four named weapons, Equipment and actual dungeon drops show 24 distinct identities. Saved item IDs, traits, stats and complete knight family animations are preserved. See `assets/weapon_variants/README.md`, its manifest, and `assets/incoming/weapon-*-prompt.txt`.

## The Kindling Road

Eleven individually generated files add Edda, Rook, bandits, matching dialogue portraits, Rook's combat poses, the mill and animated wheel, the footbridge, clues and quest items. The new `js/kindling_art.js` supplies drawing replacements; story, walls, toll rules and saving remain owned by the existing rescue module. Sources, prompts and packing details are in `assets/kindling_road/README.md` and its manifest.

The clock uses its previous compact single-line sun/moon, day and time design again. The continuous world clock, smooth dawn/dusk, resident schedules and local save fixes remain active.


## Seed of Sorrow, carried items and follow-up polish

The thirty separately generated Seed of Sorrow files contain 182 visible poses/states, including four-direction phase-two Hunter art and the revised twelve-frame mist loop plus four opening frames. See `assets/seed_of_sorrow/README.md` for prompts, packing, compatibility rows, Moonwell placement and behavior checks. The owner requested the later monster movement fix; the journal helper no longer shadows the global movement function.

`assets/story_portraits/` adds Milo and a shared resolver for all 23 story speakers. `assets/enemy_deaths/` adds the Plague Bloater's four-direction collapse/burst. Two generated 96px icons in `assets/ui/` replace the gift emoji and illustrate the bag. Their originals/prompts are `assets/incoming/gift-reward*` and `bag*`; `tools/pack_ui_additions.py` reproduces them.

The Bag opens from its HUD button, B, or the pause menu. It shows actual worn/owned gear, relics, supplies, quest items, saved purse and separate expedition loot. Draught use delegates to the existing healing action. Filters, scrolling, focus, Equipment handoff and 320/390px layouts are verified. The equipment HUD button is icon-only at the owner’s request. Exact available points remain on the character card and attributes screen.

All four Kindling Road scenes are now 2400×1800 world units, with extended terrain, river, path and forest outskirts, and camera bounds that fill a 1920px viewport. Old checkpoint outer walls migrate. Both rescue endings and the Edda toll still pass.


## Completed runtime artwork and matching portraits

See `ASSET-COMPLETION.md` and `completion-audit.json` for the filename/source audit and the separately verified runtime additions. This pass adds 29 individually generated PNGs with 131 visible frames: 23 replacement dialogue portraits, four directional enemy death atlases, a four-frame Rotheart spore and an eight-frame level-up celebration. Boglights now use their existing burst artwork on defeat.

The level-up effect is attached to the player's feet for one 1.3-second sequence, with quiet reduced-motion behavior and expiry on scene change. The old large drawn circle is removed. XP, stat-point awards and local checkpoint behavior are preserved. Originals and exact prompts are in `assets/incoming/`; packing scripts are in `tools/`.
