# Distinct ordinary weapon grades

Fifteen individually generated transparent 96×96 PNGs distinguish Fine, Rare and Heirloom versions of Blade, Spear, Twin Daggers, Warhammer and Battle Axe. Common weapons keep their original five icons; the four named weapons keep their separate named artwork. Together these form 24 distinct weapon type/rarity or named identities. Two items of the same type and rarity intentionally share the same model; their trait list explains their statistical differences.

`js/weapon_art.js` resolves icons by weapon family plus rarity. `GEAR.icon` caches that complete identity and selects named art before any generic fallback. Equipment slots/lists and actual dungeon drops use the same resolved PNG. Loaded artwork replaces any temporary fallback after loading. Ordinary non-common weapon names include the rarity so the list identifies them clearly. Existing saved item UIDs, traits, stats, prices, salvage rules, and family-based complete knight animations are preserved.

All source images and exact built-in image generation prompts are in `assets/incoming/weapon-<name>.png` and `weapon-<name>-prompt.txt`. `manifest.json` records the shipping files and sources. `tools/pack_weapon_variant.py` mechanically crops, scales with nearest-neighbor sampling and normalizes alpha. Gameplay remains local.
