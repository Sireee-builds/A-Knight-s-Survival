---
name: verify-game
description: Check A Knight's Survival after any change to index.html, js/ or css/. Runs a dependency-free script that confirms every script and stylesheet in index.html exists, finds files that are never loaded, flags mixed ?v= cache versions, syntax-checks every JS file with Node, and can load the game in headless Chrome to catch console errors. Use before committing, or when the game shows a blank screen or a script error.
---

# Verify the game

The game has no build step and no test suite, so this is the safety net. Run it from the repository root:

```bash
python3 .agents/skills/verify-game/scripts/check_game.py            # fast: references, versions, JS syntax
python3 .agents/skills/verify-game/scripts/check_game.py --browser  # also loads index.html in headless Chrome
```

It exits with code 1 on any **ERROR**. **WARN** lines are worth reading but do not fail the check.

| Check | Why it matters |
|---|---|
| Every `<script src>` / `<link href>` in `index.html` exists | A missing file stops every feature script loaded after it |
| Every `js/*.js` and `css/*.css` is loaded | A new feature file that is never added to `index.html` does nothing |
| All `?v=` versions match | A file whose version was not bumped is served stale from the browser cache |
| `node --check` on each `js/*.js` | One syntax error takes the whole game down |
| `--browser`: no uncaught console errors | Catches load-order mistakes, such as wrapping a function that is not defined yet |

## Manual play test

The script cannot play the game. For gameplay changes, also:

1. Serve the folder: `python3 -m http.server 8000` (or open `index.html` directly; the game works from `file://`).
2. Start a **new** knight and also **Continue** an existing save. Old saves miss any new `SAVE` fields, and that is where most bugs show up.
3. Try the change with the keyboard and on a touch layout (Chrome DevTools device mode). Touch controls live in `touch_tap.js` and the on-screen buttons.
4. Watch the DevTools console while you play.

## Notes

- The save lives in `localStorage` under `ravenmoor-save-v1`. To test from a clean save, run `localStorage.removeItem('ravenmoor-save-v1')` in the console. Settings are in `ks-settings-v1` and audio volume in `ravenmoor-audio`.
- `assets/qa/*.json` and `assets/polish-validation.json` record earlier QA passes. Art validators live in `tools/validate_*.py` (they need Pillow and NumPy).
