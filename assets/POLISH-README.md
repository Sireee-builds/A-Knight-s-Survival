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

`assets/polish-validation.json` checks all 182 PNG sheets and shared UI slices in the expanded libraries: dimensions, nonempty cells, binary alpha, fixed fireplace structure, stable shard silhouettes and compatibility of the original trophy cells. Its frame total includes alternate UI resolutions of the same artwork.

Browser checks cover the cottage, Equipment and level-50 unlocks, all dungeon acts, loot collection, Bastion choices, drinks, dizziness, game payouts, reload recovery and portrait/landscape result layouts. All browser checks block non-local requests and report no missing assets or JavaScript errors. Artwork generation used the previously authorized cloud generator; gameplay and saving use local files and browser storage.

Packing scripts in `tools/` use Pillow with nearest-neighbor resizing and hard alpha. Individual manifests record source files, frame sizes and grids. No code was committed, pushed or deployed.

## Shared tavern UI theme

`css/ui_theme.css` and `js/ui_theme.js` apply the approved tavern material system to the title, pause menu, Settings/help, NPC dialogue, shops, quests, Equipment, Trophy Hall, blessing/Bastion choices, results and touch controls. Five losslessly cropped frame/wood assets in `assets/ui_theme/` come directly from the approved generated tavern button sheet; `tools/pack_ui_theme.py` reproduces them. Borders use nine-slice rendering in both CSS and the canvas HUD, keeping corners at a fixed scale. Burgundy marks primary or selected actions; disabled controls remain muted. Dynamic dialogue and equipment buttons receive the same skin without replacing their actions. The village clock moves below the location hint on small screens to avoid the level card and purse.


## Eastward and live tavern expansion

See `assets/eastward/README.md` for the 2400×1500 map, five new adult residents (including a married couple), four furnished homes, eight named equipment pieces, generated beehives, redesigned Wyvern exterior and physical-table dice throws. The adult tavern roster includes the new residents.

## Living village, equipment appearance and cottage layouts

See `assets/village_life/README.md` for wandering routines, distinct homes, Milo’s rescue and the cottage arrangement controls. `assets/hero_equipment/README.md` documents the archived outfit experiment. The user chose the original complete knight animations for gameplay and Equipment, so the separate outfit/weapon layer is no longer loaded. The complete updated library has 182 validated PNG sheets/slices and 1,206 visible cells including UI resolution variants.

## Visible equipped weapon animations

`assets/equipped_knight/` contains 24 complete character sheets (288 frames) for eight weapon variants. The original sword retains its original complete atlas. Equipped weapons are visible during standing, walking, attacks, rolls and Spin, and the Equipment preview follows the same selection. Twenty sheets were generated one at a time; four existing complete attacks were repacked at a consistent body scale. The game does not draw detached inventory icons as weapons. See the folder README and manifest for source files and prompts.

## Forest bone piles

The four white geometric placeholders in Wolf Hollow now use the generated shaded `assets/forest/forest_bones.png` sprite at a width of 30 world pixels. They render as stationary ground decorations beneath characters. `assets/forest/manifest.json` records the source and exact prompt; `tools/pack_forest_bones.py` reproduces normalization.
