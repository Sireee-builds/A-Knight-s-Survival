# A Knight's Survival

A 2D medieval hack and slash for desktop and mobile browsers. Name your knight, live in the village of Thornwick, climb the Spire and follow the story through five chapters. There is no build step, and the game needs no internet once it is downloaded.

**Play online:** https://a-knights-survival.netlify.app

**Play offline:** download the repository and double-click `index.html` (Chrome, Edge or Firefox).

## Controls
| Action | Keyboard / mouse |
|---|---|
| Move | WASD or arrow keys |
| Strike | J or left click |
| Roll (dodge) | Space, Shift or K |
| Spin (skill) | R, L or right click |
| Drink a draught | Q |
| Talk / interact | E, F or Enter |
| Equipment and stats | I |
| Bag | B |
| Chronicle (main story) | C |
| Quest journal | N (in town) |
| Area map | Tab (Thornwood and the Kindling Road) |
| Toggle music | M |
| Pause | Esc or P |

On touch screens, drag the left side of the screen to move. Tap anywhere to strike, and hold to keep swinging. Use the buttons on the right to roll, spin and drink.

## The story
Press **C** to open the Chronicle. The chapters are played in order, and each one has a recommended level:

1. **The Spire Wakes**: Captain Hale's briefing, your first expedition, and Teo's tracks in the Drowned Crypts.
2. **The Briar's Due** (level 5): the Thornwood. Help Wenna and Brother Aldous, clear the bandit camp, take Teo's satchel to Mira, then face the Briar.
3. **The Kindling Road** (level 12): Nessa's son Milo is missing. Search three bandit camps for clues, clear the toll-takers off Edda's bridge, hold the Quarry Camp against five waves, defeat Rook the Deserter, then walk Milo home.
4. **The Seed of Sorrow** (level 17): Brother Aldous tells you of the seed the Briar left behind, and you follow it into the deep Thornwood.
5. **The Hollow Throne**: the final climb of the Spire. Teo, Bram and Rook each lend you a boon if you spared them. An epilogue follows.

Chapters 6 and 7 are coming soon. Arriving in an area below its recommended level shows a warning, and enemies grow much stronger in later chapters.

## What else there is to do
- **The Spire:** dungeon runs through three acts with bosses, blessings, relics and gear drops. The **Endless Halls** (from Captain Hale) is a survival mode with ever larger waves and a boss every fifth wave.
- **Your knight:** level up to 50, spend stat points, and equip weapons and armor from the forge, shops and loot. Pick a portrait for your HUD from the gear you have earned.
- **Thornwick:** villagers with their own routines, gossip, friendships, gifts and quests. A noticeboard by your shed suggests quests for your level. The village has a day and night cycle.
- **Your cottage:** decorate and rearrange it, sleep in your bed, and collect trophies on the wall and the chimney.
- **The farm:** grow crops, collect eggs from the chicken yard, ship produce in the crate, and have Tobin cook your harvest at the Drowsy Wyvern.
- **The tavern:** drinks and dice games against the regulars.

Progress is saved in your browser automatically, and **Continue** returns you to where you left off. Clearing browser data removes the save.

## For developers
Everything is plain HTML, CSS and JavaScript loaded by `index.html`. There is no build step or package to install.

- `js/game.js` – the core: engine, village, dungeon runs, siege waves and saving (`SAVE` in local storage).
- Most other scripts in `js/` add one feature each by wrapping the global functions they extend (for example `const old=spawnEnemy; spawnEnemy=function(){...}`), so `game.js` stays mostly unchanged. A few of them:
  - `main_story.js` – the five chapters and the Chronicle; `chapter_scaling.js` – recommended levels and enemy strength per chapter.
  - `thornwood.js`, `thornwood_seed.js` – Chapters 2 and 4; `eastward_rescue.js` – the Kindling Road (Chapter 3).
  - `npc.js`, `npc_data.js`, `chat_data.js` – conversations, villager knowledge, memory and quests. It all runs from data, with no AI model.
  - `equipment.js`, `gear.js`, `relics.js`, `bag.js` – levels, stats, gear, relics and the bag.
  - `enemies.js`, `seed_monsters.js`, `endless.js` – extra foes and the Endless Halls.
  - `village.js`, `villager_routines.js`, `home.js`, `cottage_layout.js`, `farm.js`, `tavern.js` – village life.
  - `hero_create.js`, `title_menu.js`, `session_save.js` – naming your knight, the title screen and resuming a saved scene.
  - `sound.js` – music and sound effects, all generated in code with Web Audio.
- `css/` – page, HUD and menu styles; `css/ui_theme.css` holds the shared oak, brass and burgundy theme.
- `assets/` – all art and fonts, stored locally. Several folders have their own README with sources and details.
- `tools/` – Python scripts used to rebuild the sprite and tile atlases (needs Python 3 with Pillow and NumPy: `pip install pillow numpy`). Some read the original art sheets in `assets/source/`, which are not shipped with the game; they are kept on the `art-sources` branch.

When you change a script or stylesheet, bump the `?v=` version on its links in `index.html` so browsers load the new copy.

`.agents/skills/` holds guides for AI coding agents (and people): `add-feature-module`, `story-chapter`, `combat-and-enemies`, `rpg-balance-and-loot`, `world-npcs-and-dialogue`, `art-audio-and-ui-polish`, `verify-game` and `patch-notes-release`. To check the game after a change, run `python3 .agents/skills/verify-game/scripts/check_game.py --browser`.

The live game is hosted on Netlify (project `a-knights-survival`). It is not linked to this repository: after pushing, upload the game again, with only `index.html`, `.nojekyll`, `js/`, `css/` and `assets/` (the notes, docs and tools are left out).
