# A Knight's Survival

A 2D medieval hack and slash for desktop and mobile browsers. No build step and no internet needed.

## Play
Double-click `index.html` (or drag it into Chrome, Edge or Firefox).

## Controls
| Action | Keyboard / mouse |
|---|---|
| Move | WASD or arrow keys |
| Strike | J or left click |
| Roll (dodge) | Space, Shift or K |
| Spin (skill) | R, L or right click |
| Drink a draught | Q |
| Talk / interact | E, F or Enter |
| Quest journal | N (in town) |
| Toggle music | M |
| Pause | Esc or P |

On touch screens, drag the left side of the screen to move. Tap anywhere to strike, and hold to keep swinging. Use the buttons on the right to roll, spin and drink.

## Layout
- `index.html` – page markup (HUD, menus, canvas).
- `css/style.css` – all page and HUD styles.
- `css/title.css`, `css/settings.css` and `js/title.js` – responsive illustrated title screen with keyboard/touch-safe entry and reduced-motion support. How to play and audio controls live in Settings, available from the title and pause menu. Settings preserve pause state and keyboard focus. Expedition, crowns and victory statistics are omitted from the landing page; saved game data remains available in the game.
- `assets/title/` – individually AI-generated title scene and the A Knight's Survival wordmark, featuring a battle-worn helmet, burgundy cloth and broken crown inspired by the supplied logo and the game's knight. The original weathered logo design is retained, with violet backing removed from the letter openings and gaps. The wordmark appears on the responsive title screen and browser tab. Previous art is retained locally. These are title artwork in addition to the 61-sheet game library. All assets load locally.
- `js/title_motion.js` – local title-only cloud drift, a fixed-anchor six-frame cape, and independent lantern flicker. Motion can be paused, respects reduced-motion settings, suspends in a hidden tab and stops on game entry. Optional art failures preserve the static title.
- `js/game.js` – the whole game: engine, village, dungeon runs, siege waves, saving.
- `assets/hero_atlas.png` – processed hero sprites. 672x2304, cells 224x192, feet anchor (112,176), drawn at 0.5 world units per px. Rows 0-3 walk, 4-7 attack, 8-11 roll (down, left, right, up); columns are frames 0-2.
- `assets/tiles_atlas.png` – processed tiles. 1024x640, 128 px tiles, 8 per row, drawn at 64 world units. Row 0 village, row 1 interior, rows 2-4 Act I Gloomhalls / Act II Crypts / Act III Throne.
- `assets/floors_atlas.png` – the seamless dungeon set, one row per act in 160 px cells: main floor, wall face, wall top, bones decal, portcullis (sheet background removed between the spikes), open archway. Rebuilt from `tiles_atlas.png` by `tools/make_seamless.py`, which cuts each tile along its best-matching mortar line so it repeats with no visible seam.
- `assets/village/` – Thornwick art: the 30 pieces cut from `assets/source/village_assets.png`, plus seamless grass, dirt and cobble and a flower decal. Rebuilt by `tools/make_village.py`.
- `assets/art/` – 61 files: the original 44-file checklist, animated dungeon gate, and all 16 images from `ASSETS-NEEDED.pdf`. 51 individually AI-generated files and 10 retained files; frame metadata is in `manifest.json`. Combat warning indicators were removed from the game and this library at the player's request.
- `js/combat_geometry.js` – attack timing and collision geometry helpers; no warning rendering or image loading.
- `js/expansion_art.js` – relic icons and table, matching NPC dialogue portraits, quest markers, and the new village lampposts. The replacement quest markers use three 48x64 medallion frames (available, in progress, ready), drawn at 18x24 world pixels, with modest bobbing disabled by reduced-motion preference. Enemy, ability and village-life integrations live in the separate modules described below.
- `assets/source/generated/` – selected full-resolution AI outputs, preserved before game-frame packing. Cloud image generation was authorized for artwork; the game itself uses only local files and has no cloud service dependency.
- `assets/fonts/` – Grenze Gotisch, Pixelify Sans and Alegreya Sans, stored locally.
- `assets/source/` – Sire's original art sheets (hero sheets, and tile sheets in `tiles/`).
- `tools/process_hero.py` – rebuilds `assets/hero_atlas.png` from the hero sheets.
- `tools/tiles.py` – rebuilds the tile atlas into `tools/tiles_atlas_raw.png`. Clear the white checker pixels in the door tiles by hand before copying it over `assets/tiles_atlas.png`.
- `tools/import_generated_asset.py` – packs one generated source into frames with nearest-neighbour scaling, hard alpha, a shared scale and bottom baseline (centered for effects/projectiles/icons).
- `tools/finalize_art_pack.py --output <folder>` – locally repacks, validates and exports the art library. It never generates or draws replacement artwork and does not access the network.
- `HANDOFF-cloud.md` – notes from the earlier cloud build (it describes the old single-file version).

After rebuilding the tile atlas, run `python tools/make_seamless.py` and copy the sizes it prints into `FLOORS_META` in `js/game.js`.

Scripts need Python 3 with Pillow and NumPy: `pip install pillow numpy`, then `python tools/process_hero.py`.

## Code entry points (js/game.js)
- `drawPlayer` – hero sprite and effects. `HERO_IMG` loads `assets/hero_atlas.png`.
- `TATL` loads `assets/tiles_atlas.png`; `renderVillageBgT`, `renderInteriorBgT`, `renderDungeonBgT` draw tiled backgrounds. Village layout uses `BUILD`, `ROADS` and `buildVillage`. Dungeon halls use `FLOORS`; small pillars use generated stone pillar art with a base footprint, while wide obstacles retain wall masonry.
- `NPC_ART` and `ENEMY_ART` – generated character sheets and calibrated draw scales; older code sprites provide loading fallbacks.
- `resize` sets `S` (zoom) and `PXU` (pixel buffer density).

The 44-file art checklist is complete. New files were generated individually with the finished hero and village artwork as references. Existing hero and terrain atlases remain the game's source for those completed assets. Some nominal 32x48 frames are stored at 64x96 and drawn at half scale to preserve detail without enlarging the characters. Village buildings, market props and camera zoom were reduced, entrance coordinates were aligned to the art, and Wren remains smaller than adults.

Torches attach at their wall bracket rather than the sprite feet; amber lighting follows the flame. Dungeon barricades use fitted timber modules and the gate has four opening frames. Ballista art separates the stationary trestle from its loaded/fired upper mechanism; aiming rotates the weapon in a foreshortened horizontal plane and bolts leave the rail tip.

Village and hero walk cycles advance by actual movement after collision, charging enemies hold a committed pose, and windups use restrained anticipation. Torch, campfire and lamppost hardware is registered to its first generated pose; the axe uses rigid quarter-turns of its generated seed. Gate posts and small pillar bases have matching collision. Dialogue panels include their padding in mobile widths.

The second checklist's 16 files are `relics`, `relic_table`, `quest_marks`, `portraits`, `shieldbearer`, `bloater`, `shade`, `gargoyle`, `fx_new`, `ability_icons`, `axe`, `window_glow`, `lamppost`, `campfire`, `sleep_bubble`, and `gifts`. The PDF's optional recorded audio was not downloaded; existing game sound remains local.

## NPCs: knowledge bases, memory and quests
- `js/npc_data.js` – one entry per villager: persona, voice lines, facts (`keys` or a shared `topic` + `text`), opinions of the others, daily gossip and a quest. Add a fact by copying one line; `text` can be a function of the save so answers change with progress.
- `js/chat_data.js` – small talk for each villager: things you can bring up (`talk`) and things they bring up themselves (`asks`), each with a few natural replies and their answers.
- `js/npc.js` – conversations. Talking to someone is a natural back-and-forth: they greet you (or ask you something), you pick what to say from a few lines (small talk, their news, their opinions of the others, what they know, their quest, their shop), they answer, and you can react or move on. The choices change as you talk and favour things you haven’t asked yet. There is no topic menu or typing box anymore.
- Memory is kept in the save: kills per enemy, bosses beaten, last expedition (won, fell, retreated, how deep), rapport with each NPC, topics asked, quests. Greetings react to what happened since you last spoke.
- Quests: Pell (8 wisps), Wren (6 archers), Brannoc (4 brutes), Tobin (12 ghouls), Mira (reach the Drowned Crypts), Hale (Bone Warden), Ilse (Hexmother), Maud (Hollow King). Up to 3 at once. Quest journal: **N** in town, or **Quest journal** in the pause menu.
- It works entirely offline from data; there is no AI model. `npc.js` hooks into `game.js` by wrapping `killEnemy`, `enterRoom`, `enterSiege`, `endRun`, `pay` and the talk functions, so `game.js` itself is unchanged.

## Relics and loot
- `js/relics.js` – 14 permanent relics (list at the top of the file: name, description, stat effect `fx`). Like `npc.js`, it wraps `game.js` (`computeStats`, `killEnemy`, `openChest`, `buildInterior`, `enterRoom`, `enterSiege`, `endRun`) instead of editing it.
- Where they come from: each bastion master drops its own relic the first time it falls (Warden's Helm, Vael's Locket, the Hollow Crown); elites have a 10% chance and other foes a tiny one; old chests have a 20% chance, or else may hold a hidden purse. Only one random relic per hall. A relic floats to you when you get close, and anything left on the floor is picked up when you leave the hall.
- Wearing them: 2 slots (3 after your first victory). New relics are worn automatically while a slot is free. Swap them at the **relic table** in your cottage; see what you're wearing from **Relics** in the pause menu. Saved in `SAVE.relics` and `SAVE.equipped`.
- Brannoc and Sister Ilse can be asked about relics.

## New enemies and abilities
- `js/enemies.js` – four new foes and four new blessings, using `shieldbearer`, `bloater`, `shade`, `gargoyle`, `fx_new`, `ability_icons` and `axe` from `assets/art/`. It wraps `updateEnemy`, `hurtEnemy`, `killEnemy`, `drawEnemy`, `drawProj`, `updateCombat` and `pickScreen`. No warning indicators are drawn.
  - **Shieldbearer** (Acts I–III): its shield blocks hits from the front. Roll behind it, or use the heavy third strike, a spin or a Shield Bash.
  - **Plague Bloater** (Acts I–II): puffs up, then bursts into a poison cloud. It also bursts a moment after it dies.
  - **Shade** (Acts II–III): fades out, can't be hit while faded, and reappears behind you to slash.
  - **Gargoyle** (Act III): sleeps as a statue (half damage) until you come near, hit it, or it's the last foe left. Then it circles and dives.
  - New blessings: **Throwing Axes** (up to 3), **Shield Bash** (up to 2), **War Cry**, **Shadow Dash**.

## Sound and music
- `js/sound.js` – music and sound made in code (Web Audio). There are separate tracks for Thornwick by day and by night, indoors, each act, the siege and boss fights. It also adds ambience, footsteps and new sound effects.
- The pause menu has **Sound** and **Music** volume buttons (off / 25 / 55 / 80 / 100%). **M** toggles the music.
- To use recordings instead, put the files in `assets/audio/sfx/` or `assets/audio/music/` and list their names in `AUDIO_FILES` at the top of `js/sound.js`.

## Village life
- The cottage, forge and tavern use individually generated compact replacements from `assets/art/` at widths 142, 160 and 172 world pixels. Door paths, prop placements, collision bounds, smoke and window lights follow the new art. The north gate is 300 world pixels wide at foundation y=112. Adjoining walls repeat the actual left and right gate-wing stonework at the same native scale and tile phase; the gatehouse crop omits the wings' outer cutout outlines so the masonry blends across the joins.
- `js/village.js` – a day and night clock. Time passes during active play (one in-game hour is 25 seconds). Your bed lets you sleep until morning or nap until evening. The clock shows at the top of the screen.
- Night: the village darkens. Lamps, doorways, a bonfire in the square (`campfire.png`) and fireflies light it. Maud, Pell and Wren go home; Wren and Pell head back at dusk. Captain Hale keeps the night watch, and Gorm sleeps by the fire (`sleep_bubble.png`) instead of in the tavern.
- Lit windows: at night each building's windows glow (`window_glow.png`, positions in `WINDOWS` in `js/village.js`).
- Friendship: villager dialogues show hearts. Talking once a day, asking about things and finishing quests raise friendship. At 6 a villager gives a gift, and at 12 they grant a lasting favour (a small permanent bonus). Gift dialogues show the item from `gifts.png`. **Friends** in the pause menu shows everyone. Saved in `SAVE.friend`, `SAVE.clock` and `SAVE.day`.

## Generated artwork update

The 62-file update library (416 visible frames) is in `assets/updates/`, with the selected generated originals and individual prompts in `assets/incoming/`. See `assets/updates/README.md`, `manifest.json`, `validation.json` and `runtime-checks.json` for dimensions, provenance, integration and verification. `js/update_art.js` loads local PNGs; `js/update_art_ui.js` connects their interface icons and portraits. The original art library is preserved.

Thornwood terrain, props, all ten foes, NPCs, projectiles, action effects, gear, trophies, cottage upgrades, stat icons, level-up and four alternate weapon attack sheets use the new artwork. The stream art is prepared for the checklist's later area; the root-ring warning art remains unused because indicators are disabled. No cloud service is called during play. Existing synthesized audio is unchanged.


## Cottage, dungeon, tavern and interface polish

See `assets/POLISH-README.md` for the new generated artwork, larger UI sources, level-50 trophy, animated cottage props, dungeon loot and cinders, playable tavern drinks and NPC dice games, and revised victory/results screen. The game and saves run locally; there are no cloud calls during play.

The title, pause/settings, dialogue/shop/quest options, Equipment, Trophy Hall, blessing/results menus, canvas HUD and touch buttons now share the tavern's oak, brass and burgundy artwork through `css/ui_theme.css` and `js/ui_theme.js`. The five shared image slices in `assets/ui_theme/` reuse the approved generated button art, with fixed-size corners and visible focus, selection and disabled states.


## Eastward neighborhood and live tavern games

Thornwick now spans 2400×1500 world units. Follow either original eastbound street to meet five new residents and visit four homes; Nessa and Corin are married, and the residents go home at night. Corin sells four new weapons and Ada sells four new armor pieces, all with individual generated artwork and distinct stats; they also enter the rare loot pool. See `assets/eastward/README.md` for the roster, prices and exact stats.

Tavern wagers now include 50%, all in and custom whole-crown amounts. Paid dice throws move onto the physical room table with generated tumble animations before returning to the results. Two visible adult opponents rotate after three rounds or 75 seconds; the new residents are in that roster. Paid results recover exactly once after reload. The Wyvern exterior uses the new `bld_tavern_v2.png` at its existing map scale, with aligned entry and lighting. All gameplay and saving remain local.

## Original knight, living neighbors and a family rescue

The original complete knight animations are restored at the user's request. The original sword uses `assets/hero_atlas.png`. Every other equipped weapon now has complete original-style knight carrying, attack and roll sheets in `assets/equipped_knight/`, including the four named weapons. Weapons are already drawn into the hands in every pose; switching gear updates the world and Equipment preview. Spin, flashes and afterimages follow that equipped weapon too. The separate inventory-icon weapon layer is no longer loaded; its generated sources remain archived. Existing equipment, forge tiers and combat stats are preserved.

Eastward residents walk longer routes, pause near you, make occasional remarks and move around their homes at night. The weaver, beekeeper and courier have distinct new house silhouettes, and all four households have their own generated workstations. Speak to Nessa about Milo, follow the eastern trail, clear the bandit camp, open his cage and guide him home. The child is never a combat target. Reunion persists; Nessa pays the quest reward once.

In your cottage, use the Home ledger’s **Arrange decorations / open storage chest** option or the decoration chest. Select or drag a decoration, use arrows for precise movement, **Flip**, **Store in chest**, or **Place from chest**. Save layout to keep it; Cancel restores the previous layout. Collision bounds and interactions move with objects, the exit stays clear and purchased bonuses remain active while stored. Layouts are saved locally. See `assets/village_life/README.md` and `assets/hero_equipment/README.md`.

See `assets/equipped_knight/README.md` for the complete weapon animation library, source prompts and normalization.


## Player portraits and local continuation

Click the portrait beside your level to choose an avatar. The picker uses close-up crops of the existing generated knight and armor PNGs, including the complete equipped-weapon animation library. Starting knight and village clothes are available immediately. Obtaining gear unlocks its weapon or armor portrait permanently, even if the item is later salvaged. Existing saves unlock portraits for equipment already in the pack. Current equipment follows the worn weapon; choosing another portrait changes only the HUD picture. Level, XP, stat points and the separate Equipment button remain available. Portrait cards adapt to the actual panel width, constrain their images and wrap long names; the picker scrolls on small screens.

`js/session_save.js` checkpoints the live scene and account progress together in the existing local browser save. Continue restores village/interior positions, dungeon geometry and combat state, Bastion waves, Thornwood encounters and the rescue escort. Health, consumables, equipped gear, uncollected loot and pending blessing choices resume together. A checkpoint runs every second, after save-producing actions and on page exit/backgrounding. Completed expedition rewards and paid tavern throws settle once. Unsaved cottage layout edits remain drafts until Save layout is chosen. Saves remain in this browser for the same local address; clearing browser storage removes them. Older saves without a scene checkpoint use the usual village start until the first checkpoint is written.


## Shed noticeboard and dedicated Spin

A generated quest noticeboard stands beside the shed near your cottage. Approach and press **E** (or tap **Read**) for **Recommended quests**. Completed objectives rank first, then accepted quests and level-appropriate requests. Cards show current progress, suggested level, reward and directions; completed quests are omitted. Other requests and the current Thornwood story remain accessible, alongside the quest journal. Speak with the original NPC to accept a request or collect its reward; reading the board does not spend money or use a quest slot.

Spin now has eight dedicated full-character frames for each of the nine weapon appearances, with the weapon attached to the hands and the cape following the turn. **R**, right-click and the touch Spin button use these generated sheets instead of rotating carrying poses. The animation follows starting facing and skill progress; damage timing and cooldown stay the same. See `assets/hero_spin/README.md` for assets and prompt locations.


## Day, night and the village clock

One full in-game day takes ten minutes of active play. The same clock now advances in the village, interiors, forest and dungeons, pauses in menus or hidden tabs, and resumes from the locally saved time. Ending an expedition preserves the current time instead of forcing late evening. Midnight increments the day; sleeping advances to the next appropriate morning without rewinding time or double-counting the date.

Dawn runs 05:00–07:00, daylight 07:00–17:00, dusk 17:00–20:00, and night 20:00–05:00. Village and forest lighting blend smoothly through sunrise and sunset. Both neighborhoods follow the same household schedule: residents are indoors from 20:00 until 07:00. The restored compact clock shows the original sun/moon mark, day and time on one line. It stacks below the location hint when there is insufficient space beside the player card.


## Bag and the new forest artwork

Press **B**, select **Bag** in the pause menu, or use the leather-bag HUD button to inspect carried belongings. Filter gear, relics, supplies and quest items; worn items are marked and expedition loot is listed separately from the saved purse. Healing draughts can be used there, and **Open Equipment** leads to the existing gear/stat controls.

The Seed of Sorrow art library, sources and packing details are documented in `assets/seed_of_sorrow/README.md`. Story portraits now cover all 23 speakers, the gift option uses matching art, and Plague Bloaters visibly collapse and burst when killed. The four Kindling Road scenes have larger 2400×1800 playfields that fill desktop views while retaining their quest state and local checkpoints.


## The main story

`js/main_story.js` joins every story into one chronicle with five chapters, played in order:
1. **The Spire Wakes**: Captain Hale's briefing, the first expedition, Teo's tracks in the Drowned Crypts.
2. **The Briar's Due**: the Thornwood story. The west gate opens once Hale hears about the tracks.
3. **The Kindling Road**: Hale's news from the roads opens Nessa's request and Milo's rescue.
4. **The Seed of Sorrow**: Hale's report sends you back to the Heart Glade. The watchtower log is now required.
5. **The Hollow Throne**: Hale's summons. The next Spire climb is the final one: the Moonwell's light weakens the Hollow King, and Teo, Bram and Rook lend a boon each if you spared them. An epilogue follows.

Chapters 6 and 7 show as **Coming soon**. Name one in `COMING` when it's ready, and add its steps to `CHAPTERS`.
Press **C**, choose **Chronicle** in the pause menu, or click the story line under the character card to see every chapter and step.
Progress is read from each story's own save, so older saves land on the right chapter. The new bridging steps are saved in `SAVE.story`.
