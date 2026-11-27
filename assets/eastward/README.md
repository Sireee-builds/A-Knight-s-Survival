# Eastward and the Drowsy Wyvern

The local village now measures **2400 × 1500 world units**, up from 1600 × 1300. The original homes, shops, gate and quest locations retain their coordinates. Follow either old eastbound street past the original village to reach Eastward. Two connecting lanes, a small garden, benches, lamps, flowers, trees and Orson's generated beehives fill the new neighborhood.

## Five residents, four homes

| Resident | Home | Service |
| --- | --- | --- |
| Nessa the Baker | Northwest bakery cottage, shared with Corin | Warm bread restores 25 health for 12 crowns |
| Corin the Carpenter | Northwest bakery cottage, shared with Nessa | Four specialist weapons |
| Ada the Weaver | Northeast weaving house | Four fitted armor pieces |
| Orson the Beekeeper | Southwest honey cottage | Honey restores 40 health for 18 crowns |
| Ivo the Courier | Southeast post house | Neighborhood directions |

Nessa and Corin are married and stroll together during the day. Each resident has their own dialogue, portrait and friendship rewards. At dusk they head for their homes; from 20:00 until 07:00 they are indoors. All four homes have doors, furnished rooms and exit mats. The couple share one home. The five adults also join the tavern's rotating opponent roster.

## Eight named equipment pieces

Corin and Ada sell these pieces for crowns and iron shards. The same pieces can appear in rare loot. Every piece has an individually generated 96px inventory image and keeps its existing weapon archetype's attack animation. Forge tiers continue to strengthen the worn piece.

| Piece | Stats relative to forged base | Cost |
| --- | --- | --- |
| Lanternwatch Sabre | 112% damage, 108% swing speed, 100% reach; +4% critical chance | 420 crowns, 3 shards |
| Thornwood Pike | 98% damage, 82% swing speed, 155% reach; +3% critical chance | 460 crowns, 3 shards |
| Raven's Talons | 74% damage, 152% swing speed, 80% reach; +13% critical chance | 500 crowns, 4 shards |
| Hearthbreaker | 165% damage, 67% swing speed, 108% reach, 250% knockback | 560 crowns, 5 shards |
| Lanternwatch Cuirass | +45 max health, +9% guard, −7% movement speed | 520 crowns, 4 shards |
| Wayfarer Coat | −10 max health, −1% guard, +12% movement speed; rolls recharge 20% faster | 380 crowns, 2 shards |
| Emberweave Vestments | −15 max health; Spin recharges 28% faster; heal 7.5% after each hall | 480 crowns, 4 shards |
| Briarbound Hauberk | +15 max health, +2% guard, 25 thorn damage returned to attackers | 500 crowns, 4 shards |

Existing stat floors and caps still apply, including guard's zero floor, the level-50 cap and the stat soft cap. Shop purchases check available funds, available pack space and ownership before charging. Existing items and equipped gear are preserved. Equipment previews show the resulting character stats.

## Live tavern play

The redesigned Wyvern exterior uses `assets/art/bld_tavern_v2.png`; the previous sprite is retained. Its footprint remains 172 world units wide. The door, road, collision footprint, chimney and window lighting follow the new artwork.

The color game and high/low game use separate eight-frame generated tumble strips. Wagering closes the setup panel temporarily and focuses the camera on the actual room table: three dice travel onto the felt, bounce, tumble and settle before the results return. While walking around the room, NPCs also make occasional cosmetic throws. Cosmetic throws never spend the player's crowns.

Choose 5, 10, 25, **50%**, **All in**, or enter any affordable positive whole-crown amount. Half-purse wagers round down. Invalid or unaffordable amounts disable rolling. Color payouts remain: no match loses the stake; one, two or three matches return the stake plus one, two or three stakes in profit. High/low pays one stake in profit for a correct prediction. Stakes and results are committed before the animation and settle exactly once, including after reloading.

Two adult opponents sit or stand at the table. The roster changes after three rounds or 75 seconds, with swaps deferred during paid rolls. New arrivals walk to their seats. Guest quest markers and floating name labels are omitted to keep the felt clear; their names and portraits appear in the game panel. Reduced-motion preferences suppress tumbling and bounce motion.

## Artwork and verification

Eighteen Eastward source images were generated with the built-in image_gen tool in separate sequential calls: five villager sheets, four houses, eight equipment icons and one three-variant hive strip. Five portraits are cropped and normalized from the corresponding generated front idle frames. All sources and individual prompts are in `assets/incoming/eastward-*`; normalized sprites and provenance are in this folder's `manifest.json`. `tools/pack_eastward_asset.py` preserves shared scale, bottom-center anchors and binary alpha.

The tavern redesign and its two roll strips were also generated individually, with their sources and prompts retained in `assets/incoming/`. No cloud calls are made during gameplay. Existing saves, forge progression, quests and balance settings are retained. Browser checks use isolated saves and block non-local requests.
