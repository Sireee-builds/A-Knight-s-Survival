---
name: story-chapter
description: Add or change main-story content in A Knight's Survival - chapter steps in the Chronicle, a new chapter replacing a "coming soon" slot, recommended levels and enemy strength per region, and story XP. Use when the request touches chapters, quests in the Chronicle, Captain Hale's story beats, or chapter balance.
---

# Story chapters

## Where the story lives

| File | Role |
|---|---|
| `js/main_story.js` | The Chronicle. `CHAPTERS` lists each chapter's steps, and `COMING` lists the "coming soon" titles. Loaded after every story file. |
| `js/chapter_scaling.js` | `REC` (recommended level per chapter), `XPM` (XP multiplier per chapter), `chapterHere(x,y)` (which chapter's ground the player stands on), and the under-level warning. |
| `js/thornwood.js`, `js/thornwood_seed.js` | Chapters 2 and 4. Their state lives in `TW.T()` and `TW.T().sos`. |
| `js/eastward_rescue.js`, `js/eastward.js`, `js/eastward_data.js` | Chapter 3, the Kindling Road (`SAVE.eastward`). |
| `js/npc.js`, `js/npc_data.js`, `js/chat_data.js` | Dialogue, villager knowledge and side quests (`SAVE.quests`). These are data-driven, with no AI model. |
| `js/game.js` | Chapters 1 and 5 happen in the Spire, which keeps its own act-based scaling (`diff()`). |

## Chapter steps

Each step in `CHAPTERS` is `[short HUD line, full journal line, done()]`. The first two can also be functions, so the wording can follow progress inside a step. `done()` must read **existing** saved state, such as `tw().q2>=2`, `SAVE.bosses?.warden`, or `ea().childHome`, so old saves land on the right step. Keep any new bridging flags in `SAVE.story` through the `ms()` accessor. A chapter opens only when the one before it is done.

## Adding a chapter

1. Build the content in its own module (see the `add-feature-module` skill) with its own `SAVE.<name>??={}` namespace.
2. Move the title out of `COMING` in `main_story.js` and add a `CHAPTERS` entry whose steps read that namespace.
3. In `chapter_scaling.js`, add its recommended level to `REC` and its XP multiplier to `XPM`, and teach `chapterHere()` where its ground is (for example `RUN.<flag>` or map coordinates).
4. Check the balance: the header of `chapter_scaling.js` explains the curve. The story alone should bring a knight close to the next chapter's recommended level.
5. Update the chapter list in `README.md`, then run the `verify-game` skill and play the chapter from a save that has just finished the one before it.

## Writing style

Story text uses plain, warm English and curly apostrophes (`’`). Name the place and the person in each step ("Tell Brother Aldous at the Hunter’s Lodge…"). Captain Hale links the chapters together.
