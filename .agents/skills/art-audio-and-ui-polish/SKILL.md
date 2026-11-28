---
name: art-audio-and-ui-polish
description: Follow the pixel-art asset pipeline, Web Audio sound synthesis, and tavern UI / mobile touch standards in A Knight's Survival. Covers tools/ pack and validate scripts, manifest.json, binary alpha and nearest-neighbor scaling, sound.js buses and sfx, css/ui_theme.css oak-and-brass styling, touch ergonomics, and reduced motion. Use when adding art, sounds, menus, or HUD elements.
---

# Art, audio, and UI polish

## 1. Pixel-art pipeline

- **Never hand-draw raw pixel art inside pack scripts.** Scripts in `tools/` (`pack_*.py`, `import_generated_asset.py`, `validate_*.py`) mechanically slice, normalize, and validate PNGs using Python 3 + Pillow + NumPy.
- **Packing rules**:
  - Nearest-neighbor scaling only (no bilinear blur).
  - Binary alpha (`alpha >= 160 -> 255`, else `0` with RGB cleared to `0`).
  - Shared scale and common feet baseline across all frames of a character animation sheet.
  - Every asset folder keeps a `manifest.json` describing cell sizes and grids.
- **Repo hygiene**: raw generated sources live in `assets/source/` or `assets/incoming/` (both git-ignored; archived on the `art-sources` branch). Never commit raw sources or ship them to Netlify.
- **Graceful loading in JS**: always load images with `onerror` fallbacks and check `im && im.complete && im.naturalWidth > 0` before drawing (see `js/enemies.js`), so a missing PNG falls back cleanly instead of throwing.

## 2. Audio (`js/sound.js`)

- Music and sound effects are synthesized in code with **Web Audio** (no external audio libraries). Only specific folders (e.g. `assets/farm`) use audio clips.
- Route new sounds through `tone(freq, dur, type, vol, slide, delay, out)` and `noise(dur, vol, freq, type, delay, out)` so they automatically honor the master compressor, `sfx`/`mus`/`amb` gain buses, mute (`M`), and saved volume (`localStorage['ravenmoor-audio']`).
- Keep SFX punchy and distinct by pitch/envelope: short high triangle/sine for UI/pickups, low filtered noise + downward pitch slide for heavy impacts, short chord arpeggios for fanfare.

## 3. UI theme and mobile touch (`css/ui_theme.css`, `js/touch_tap.js`)

- **Shared tavern theme**: every menu uses `body.tavern-ui` with `.ui-panel` and `.ui-button` (oak wood grain, brass frames, burgundy active states, `image-rendering: pixelated`). Reuse the CSS variables (`--ui-ink`, `--ui-panel`, `--ui-brass`, `--ui-amber`, `--ui-text`, `--ui-muted`) instead of inventing a new palette.
- **Touch ergonomics**:
  - Minimum `44px` tap target height (`min-height: 44px`, `touch-action: manipulation`).
  - Modals must scroll cleanly on small screens (`max-height: calc(100svh - 24px)`, `overflow-y: auto`, `overscroll-behavior: contain`, `touch-action: pan-y`).
  - Desktop shortcuts (`Tab`, `I`, `B`, `C`, `N`, `E`) must have a reachable touch equivalent (HUD button, pause menu button, or tap-to-interact).
- **Accessibility**: respect `matchMedia('(prefers-reduced-motion: reduce)')` for ambient animations and default screen shake, and keep `:focus-visible` outlines clear.
