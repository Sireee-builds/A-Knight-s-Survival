---
name: rpg-balance-and-loot
description: Tune progression, stats, level curves, chapter scaling, weapons, armor, relics, shops, and economy in A Knight's Survival. Covers equipment.js (levels 1-50, soft/hard caps), gear.js (weapon/armor archetypes, rarities, traits), chapter_scaling.js (recommended levels and XP multipliers), and gold/shard pacing. Use when adding gear, relics, shops, or balancing difficulty and rewards.
---

# RPG balance, progression, and loot

## 1. Where the numbers live

| System | File | Key constants |
|---|---|---|
| Levels & stats | `js/equipment.js` | `MAX_LEVEL = 50`, `PTS_PER_LEVEL = 3`, `SOFT_CAP = 25` (`PAST_CAP = 0.5`), `LIMIT = {move: 1.6, cd: 0.5}` |
| Weapons, armor & traits | `js/gear.js` | `TIER` (Rusted → Dawnforged), `RAR` (Common → Heirloom), `WEAPONS`, `ARMORS_T`, `TRAITS` |
| Chapter difficulty & XP | `js/chapter_scaling.js` | `REC = {2:5, 3:12, 4:17}`, `XPM = {2:2, 3:3, 4:3}`, `tier(R)`, `OVER` |
| Relics | `js/relics.js` | Passive run/permanent modifiers |
| Economy & consumables | `js/shop.js`, `js/bag.js`, `js/supplies.js`, `js/farm.js` | Gold, shards, draughts, packed meals |

## 2. Stat and weapon design rules

- **Attributes** (`equipment.js`): Strength `+3% dmg`, Vitality `+8 max HP`, Agility `+2% move speed & 2% faster roll`, Focus `+1% crit & 2% faster spin`. Keep any new stat modifier respecting `LIMIT` so high-level knights stay controllable and don't break animation/collision.
- **Weapon archetypes** (`gear.js`) trade off `dmg`, `spd`, `reach`, `crit`, `kb`, and `arc`:
  - Sword is the `1.0 / 1.0 / 1.0` baseline.
  - Fast weapons (daggers) have lower per-hit `dmg` and shorter `reach` with higher `crit`.
  - Heavy weapons (hammer, axe) have higher `dmg` + `kb` or `arc`, slower `spd`.
  - Any new weapon type must preserve a distinct tradeoff so it does not strictly dominate the others.
- **Armor archetypes** (`gear.js`) trade raw `hp`/`def` against mobility (`move`, `dodge`), reflection (`thorns`), or skill sustain (`skill`, `heal`).
- **Traits** should be concise (`+8% damage`, `hits set foes burning`) and stack cleanly without exceeding crit caps (`Math.min(0.75, ...)`).

## 3. Pacing and difficulty curve

- **Chapter strength**: `chapter_scaling.js` computes `hp: 1 + (R-1)*0.11`, `dmg: 1 + (R-1)*0.045` at recommended level `R`, then grows slowly (`OVER: hp 0.012, dmg 0.008` per level above `R`). A knight arriving under-level feels danger; a knight returning over-level feels strong.
- **XP pacing**: XP follows enemy HP (`equipment.js`) multiplied by `XPM[ch]`. Completing a chapter's story beats and side encounters should bring the player close to the next chapter's `REC` level without mandatory grinding.
- **Economy**:
  - **Gold** is the everyday currency (supplies, seeds, tavern, shop gear).
  - **Shards** are the Spire/boss currency (forging tiers, major upgrades).
  - Never let repeatable village loops (farm, tavern) trivialize Spire shard progression, and never add a gold sink that soft-locks a player out of draughts.
- **Backward compatibility**: never re-index existing trophies (`HOME.addTrophy` appends at the end) or rename existing gear/relic IDs stored in `SAVE`.
