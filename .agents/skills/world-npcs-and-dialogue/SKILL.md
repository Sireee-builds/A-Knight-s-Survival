---
name: world-npcs-and-dialogue
description: Design villagers, dialogue, gossip, side quests, daily routines, and playable areas in A Knight's Survival. Covers npc_data.js, chat_data.js, npc.js (3 active quest slots), villager_routines.js, village.js (day/night clock, friendship, gifts), and area layout/transitions. Use when adding NPCs, quests, villager dialogue, or new zones.
---

# World, NPCs, and dialogue

## 1. NPCs and data-driven dialogue

Everything runs from local data with **no AI model**:
- `js/npc_data.js`: each NPC's `persona`, `voice`, `facts` (`{keys, text}`), `opinions`, daily `gossip`, and `quest`. `WORLD_TOPICS` maps player keywords to canonical topics.
- `js/chat_data.js`: small talk, greetings, gifts, and contextual chatter.
- `js/npc.js`: dialogue engine, keyword matching, friendship, and quest tracking (`SAVE.npc`, `SAVE.quests`, `SAVE.killsBy`, `SAVE.bosses`).
- `js/quest_board.js`: village noticeboard suggesting level-appropriate quests.

Design rules:
- **Reactive text**: `text` can be a function `(S) => "..."` that reads `SAVE` so villagers react to bosses slain, chapters cleared, and people rescued.
- **Quest slots**: players hold at most **3 active side quests** (`NPCX.activeQuests().length >= 3`). Main story beats (`main_story.js`) should never be blocked by full side-quest slots.
- **Voice**: give each villager a distinct cadence and domain (Brannoc the smith, Mira the merchant, Brother Aldous the pilgrim, Captain Hale the commander, Tobin at the tavern). Keep lines short enough to read comfortably on mobile. Use curly apostrophes (`’`) in prose.

## 2. Routines and village life

- `js/village.js` owns the day/night clock (`SAVE.day`, `SAVE.clock`) and friendship (`SAVE.friend`).
- `js/villager_routines.js` moves NPCs between home, work, and tavern on a schedule and provides `VILLAGER_ROUTINES.route(scene, entity, [x, y])` for grid pathfinding.
- `js/resident_homes.js` handles villager house interiors.
- Any new NPC should have a clear daytime spot, a fallback if their routine target is blocked, and a clean interaction radius (`E`/`F`/`Enter` or tap).

## 3. Areas, maps, and transitions

Reference implementations: `js/thornwood.js` (multi-zone forest), `js/thornwood_seed.js` (gated deep expansion), `js/eastward_rescue.js` (linear road with camps, bridge, wave defense, boss, escort).
- **Clear landmarks**: give every zone a named landmark, a visual focal point, and a clear path between exits.
- **Area map**: outdoor adventure zones support the area map (`Tab` on desktop, plus a button in `pause_menu.js` for touch players).
- **Session save**: if the player can reload inside your new area, check `js/session_save.js` so their position, active encounter, and progress resume cleanly without paying rewards twice.
- **Under-level guidance**: if the zone belongs to a chapter, register its bounds in `chapter_scaling.js`'s `chapterHere(x, y)` so players get the recommended-level banner.
