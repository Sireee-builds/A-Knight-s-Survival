---
name: combat-and-enemies
description: Design, implement, and tune combat, enemies, bosses, abilities, and game feel in A Knight's Survival. Covers EDEF stats, act pools, enemy AI state machines, windups and telegraphs, hitstop, screen shake, knockback, stun, blessings, and boss phase design. Use when adding new enemies, bosses, knight abilities, or tuning how combat feels.
---

# Combat, enemies, and game feel

## 1. Core combat hooks (`js/game.js`)

- `EDEF` maps enemy type names to `{hp, spd, r, dmg, gold}` (for example `shieldbearer: {hp:62, spd:60, r:15, dmg:12, gold:5}`).
- `ACTS[1..3].pool` controls which enemy types spawn in each Spire act.
- `spawnEnemy(type, x, y)` creates an enemy; `CHAPTER_SCALING` wraps it to scale chapter-area foes, and `game.js` scales Spire foes via `diff()`.
- `updateEnemy(e, dt)` and `drawEnemy(e)` drive AI and rendering. Wrap them (never edit `game.js` directly); see `js/enemies.js` and `js/seed_monsters.js`.
- `hurtEnemy(e, dmg, angle, knockback, crit, quiet)` handles damage, knockback, crits, and death.
- `WARN` (`js/combat_geometry.js`) provides `startWind(e, state, seconds)`, `progress(e)`, `blocked()`, `rayDistance()`, and `chargeGeometry()`.

## 2. Designing a readable enemy

Every enemy should have **one clear verb** that changes how the player moves or times rolls:
- **Telegraph -> Commit -> Recovery**: give attacks a distinct windup (`0.4s` fast, `0.6–0.85s` heavy/boss) before the hitbox fires, then a brief recovery window (`0.8–1.3s`) where the player can punish.
- **Spatial readability**: differentiate foes by silhouette, color, and movement speed (`spd` 45–60 heavy, 90–110 agile, 150+ dash/dive).
- **Stun and knockback**: support `e.stun`, `e.kx`, `e.ky`, and `collideRects(e, G.scene.walls)` so shields, hammers, and War Cry interact cleanly with your enemy (see `seed_monsters.js`).
- **Obstacle handling**: if a ranged or chasing enemy can get stuck on walls/water, route around obstacles with `VILLAGER_ROUTINES.route(G.scene, e, [P.x, P.y])` on a ~1.2s timer.
- **Boss phases**: change behavior at HP thresholds (e.g. 50% HP in `eastward_rescue.js`), announce phase shifts with `banner()`, and clear adds cleanly on boss death.

## 3. Game feel ("juice")

Use the built-in feedback primitives consistently, and never overdo them:
- **Hitstop**: `G.hitstop = Math.max(G.hitstop, secs)` — `0.035s` light hit, `0.07s` heavy/crit, `0.25s` boss kill.
- **Screen shake**: `shake(amount)` — `2–3` normal hit, `5–6` heavy/wall slam, `8–10` explosion/War Cry, `16` boss kill. Always respect the user's shake setting / `prefers-reduced-motion`.
- **Particles & floating text**: `burst(x, y, col, count, spd, size, life)`, `part(...)`, `ftext(x, y, text, col, size)`.
- **Audio**: pair every windup, impact, block, and death with `sfx(...)` (add synthesized sounds in `js/sound.js`).
- **Death animations**: hook `js/enemy_deaths.js` or emit a clear burst so kills feel conclusive.

## 4. Knight abilities and blessings

- Active or triggered abilities can be added as Spire blessings (see `NEWFOES` in `js/enemies.js`: Throwing Axes, Shield Bash, War Cry, Shadow Dash) or as new knight actions.
- Respect `P.st` (computed stats from `equipment.js` and `gear.js`) and cooldown limits (`LIMIT.cd = 0.5`).
- Every new player button needs both a keyboard binding and a touch-screen control (see `touch_tap.js` and `pause_menu.js`).
