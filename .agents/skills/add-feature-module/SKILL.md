---
name: add-feature-module
description: Add or extend a gameplay feature in A Knight's Survival the way the codebase expects - a new self-contained script in js/ that wraps the global functions of game.js instead of editing them, keeps its save data in its own SAVE namespace, and is registered in index.html in the right load order with a bumped ?v= version. Use for new mechanics, enemies, blessings, menus, NPC content or village features.
---

# Add a feature module

Everything is plain browser JavaScript loaded by `<script>` tags in `index.html`. There are no modules, bundler or npm. Scripts share globals, and **load order is the dependency graph**.

## 1. Find what to hook

- `js/game.js` is the core: `SAVE`/`save()`, `G` (game state), `P` (player), `RUN` (current run or area), `update(dt)`, `spawnEnemy`, `EDEF` (enemy stats), `ACTS[n].pool` (which foes appear in each Spire act), `banner(title, text, secs)`, `sfx(name)`, and the draw functions. **Prefer not to edit it.** It also uses CRLF line endings, unlike every other file, so keep CRLF if you must touch it.
- Read the header comment of the nearest existing feature. Every file starts with a block comment that explains what it does and how it plugs in. Good examples: `enemies.js` (foes and blessings), `farm.js` (a system with its own save data), `chapter_scaling.js` (a small wrapper), `main_story.js` (story steps).
- Search before adding: `rg -n "functionName\s*=" js/` shows which files already wrap a function. Each one wraps the version loaded before it.

## 2. Write the module

Create `js/<feature>.js` following this shape:

```js
/* <Feature>: one paragraph on what it adds, the controls, where its art lives (assets/<folder>/) and which
   game.js functions it wraps. Loaded after <dependency>.js. */
const FEATURE=(()=>{
 const D=()=>SAVE.feature??={count:0};          // own save namespace; old saves lack it, so default lazily
 const upd=update;update=function(dt){const r=upd.apply(this,arguments);
  if(!G.started||!RUN||!P||G.modal)return r;    // guard: title screen, menus, no run
  // ... per-frame logic ...
  return r};
 const se=spawnEnemy;spawnEnemy=function(){const e=se.apply(this,arguments);if(e){/* ... */}return e};
 return{D};                                     // expose only what other modules need
})();
```

Rules:
- **Wrap, don't replace.** Keep the original (`const old=fn`), call it with `old.apply(this,arguments)`, and return its result.
- **Save data:** use `SAVE.<feature>??={...}` behind an accessor, and call `save()` after a change that matters. Never rename or reuse an existing `SAVE` key: players' saves already hold them. If the feature has state that must survive a reload mid-scene, see how `session_save.js` records it.
- **Art is optional:** load images with `onerror` fallbacks, as `enemies.js` does, so a missing PNG never breaks the game. Asset folders have a `manifest.json`, and some have a README.
- **Sound** is synthesized in `sound.js` (Web Audio). Add a case there instead of shipping audio files, unless the folder already uses files (for example `assets/farm`).
- **Text is player-facing English** in the game's voice: plain words, curly apostrophes (`’`) in story strings, as in `main_story.js`.
- Support **keyboard and touch**. Every new action needs a touch path, such as a button or a tap target.
- Match the surrounding style: compact, one-space indents inside an IIFE, short comments that explain *why*.

## 3. Register it in index.html

- Add `<script src="js/<feature>.js?v=VERSION"></script>` **after** every script it reads or wraps, and before any script that should wrap it. `main_story.js`, `chapter_scaling.js`, `session_save.js`, `hero_create.js`, `title_menu.js` and `pause_menu.js` stay near the end on purpose.
- Add new CSS as `<link rel="stylesheet" href="css/<feature>.css?v=VERSION">`. Reuse the shared oak, brass and burgundy variables from `css/ui_theme.css`.
- **Bump `?v=`** on every file you changed. The repo keeps one shared version string, such as `20261130b`. When you change something, set every `?v=` in `index.html` to a new value (a date plus a letter) so they stay identical: `sed -i 's/?v=OLD/?v=NEW/g' index.html`.

## 4. Document and verify

- Add the file to the "For developers" list in `README.md` if it is a new system, and mention player-visible features in the player sections.
- Run the `verify-game` skill (`python3 .agents/skills/verify-game/scripts/check_game.py --browser`), then play-test with both a new save and an old save.
- Commit with the `patch-notes-release` skill.
