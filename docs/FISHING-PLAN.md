# Plan: fishing at Willow Landing

A new area south of the farm: woods on the north half, a wide animated river on the south half, a wooden dock to fish from, and a bait-and-tackle shop. Fish go into the bag, into the farm's shipping crate for crowns, or to Tobin's kitchen for new meals.

Mock-up of the layout: `docs/fishing/willow_landing_mockup.png`. The art needed is listed in `docs/TASK-FISHING-ART.md`.

---

## 1. Getting there

- **The way in:** a new gap in the village's south fence, between the chicken pen and the farm plot (around x 795, y 1500 on the village map), with a signpost: "Willow Landing". Walk through it to enter the new area, like the west gate leads to the Thornwood.
- **The way back:** the same path at the top of Willow Landing returns you beside the farm.
- **Always open:** no story step is needed. It's a calm place to go between expeditions.
- **No fighting there:** Willow Landing is a peaceful area like the village (no enemies), so it uses the village clock, day and night lighting and saving.

## 2. The area: Willow Landing (2400 x 1500, the same size as the village)

| Part | Where | What's there |
|---|---|---|
| Woods | North half (y 0-700) | Pines and oaks along the edges, a dirt path from the village gate down to the dock, a fork to the shop, a few stumps, flowers and a bench |
| Bait & Tackle shop | West of the path | Perrin's stall: a small hut with a counter, rods on a rack, a bait barrel. Perrin stands at the counter by day and goes home at night (shop closed, like Mira) |
| Riverbank | Across the middle | Muddy bank with reeds, cattails and a few rocks |
| The Silverrun | South half (y 700-1500) | A wide river flowing east to west, **fully animated**: moving current, light glints, ripples, lily pads that bob, fish that jump now and then, reeds that sway. It can't be walked on |
| Main dock | From the bank into the river | A long wooden dock with a square end platform; fish from the end |
| Bank platform | Further east | A small wooden platform at the water's edge; a second spot with different fish |
| Rowboat | Tied to the dock | Decoration that bobs on the water |

## 3. The fishing loop

1. **Buy a rod and bait** from Perrin (a rod is needed; bait makes bites come faster and finds better fish).
2. **Stand at a fishing spot** (the dock's end or the bank platform). The prompt reads "E  Fish" (or a "Fish" button on touch screens).
3. **Cast:** the knight casts, the bobber lands in the river and floats.
4. **Wait for a bite:** 3-10 seconds (less with bait and better rods). The bobber dips, a "!" appears and a sound plays. Press E (or tap) within about 1 second to hook it; too late and it gets away.
5. **Reel it in:** a small vertical bar appears (see the mock-up). Hold E or the button to raise the green zone, let go to drop it. Keep the fish inside the green zone to fill the gold catch meter; it drains while the fish is outside. Fill it to land the fish. Harder fish dart about faster.
6. **The catch:** a banner shows the fish, its size and its price; it goes into the bag. A new biggest catch is recorded in the fishing journal.

Moving, opening a menu, or the area going dark at night doesn't break anything: walking away cancels the cast.

## 4. Fish and rarities

Five rarity tiers, **two fish in each**: ten fish in all. Prices sit next to the farm's crops (turnip 22, pumpkin 80) so fishing is a fair way to earn. Each tier has its own colour, used for the fish's name in the catch banner, the frame around its icon and its line in the journal.

| Tier | Colour | Chance of a bite being this tier (Willow rod, no bait) | How hard to reel |
|---|---|---|---|
| Common | Grey-white `#c9c0b2` | 60% | Calm, slow |
| Uncommon | Green `#8fd07a` | 25% | A little lively |
| Rare | Blue `#7aa8ff` | 11% | Darts about |
| Epic | Purple `#c08aff` | 3.5% | Fast and jumpy |
| Legendary | Gold `#f0b450` | 0.5% (only with the Iron-ringed rod) | Very hard; the green zone shrinks |

Better rods and bait move the odds toward the rarer tiers (section 5).

| Fish | Tier | Where / when | Sells for |
|---|---|---|---|
| Minnow | Common | Anywhere, any time | 8 |
| Perch | Common | Anywhere, by day | 18 |
| River Trout | Uncommon | Dock, mornings (05:00-11:00) | 32 |
| Silver Carp | Uncommon | Bank platform, any time | 40 |
| Pike | Rare | Dock, evenings (17:00-21:00) | 70 |
| River Eel | Rare | Anywhere, at night | 65 |
| Golden Carp | Epic | Bank platform, with cheese or glow-fly bait | 150 |
| Moonfish | Epic | Dock, at night, with glow-fly bait | 180 |
| Old Mother Sturgeon | Legendary | Dock, any time, Iron-ringed rod | 450 |
| Crowned Salmon | Legendary | Bank platform, dawn (05:00-08:00), Iron-ringed rod and glow-fly bait | 500 |

- **Legendaries** can be caught at most once a day each, and the first catch of each is celebrated with a big banner.
- **Junk** (an old boot, a tangle of weed) sometimes bites instead of a fish. It isn't a tier; it sells for 1 crown or can be tossed back.
- **Sizes:** every catch gets a random size within its species' range (a 21 cm perch, a 96 cm pike); the journal keeps your biggest.

## 5. Perrin's shop

| Item | Price | What it does |
|---|---|---|
| Willow rod | 120 | Lets you fish |
| Ash rod | 400 (needs 15 catches) | Bites come 20% faster; the green zone is bigger |
| Iron-ringed rod | 1000 (needs the Ash rod and a Pike) | The green zone is bigger still; needed for the legendary sturgeon |
| Worms (5) | 10 | Bites come faster |
| Cheese bait (5) | 25 | Better odds of carp and trout |
| Glow-fly bait (3) | 60 | Better odds of rare fish; needed for the Moonfish |

Perrin also buys fish on the spot (for the same price the crate gives, paid right away), so you don't have to walk back to the farm.

| Rod / bait | Effect on rarity odds |
|---|---|
| Ash rod | Uncommon and Rare bites a little more often |
| Iron-ringed rod | Rare and Epic more often; Legendary fish can bite |
| Cheese bait | More Uncommon fish (carp and trout) |
| Glow-fly bait | More Rare and Epic fish; needed for the Moonfish and the Crowned Salmon |

## 5b. Perrin's quests

Perrin gives his own side quests: the open one shows in the quest journal and on the noticeboard's story list. (They don't take one of the 3 village quest slots, and there are no friendship hearts for him yet.) He gives one quest at a time; the next one opens when the last is done.

| Quest | Perrin asks | Goal | Reward |
|---|---|---|---|
| First Bite | "Every angler starts somewhere. Bring me three fish, any fish." | Catch 3 fish | 60 crowns and 5 worms |
| Trout for the Table | "Tobin wants trout for his stew. The morning's the time for them." | Bring 2 River Trout | 120 crowns |
| The Old Pike | "There's a pike under my dock that's stolen three of my lures." | Catch a Pike | 200 crowns and 3 glow-fly bait |
| A Fish of Legend | "Fifty years I've fished this river and never landed one of the old ones." | Catch any Legendary fish | 600 crowns and Perrin's lucky hat (a small fishing bonus: legendary bites a little more likely) |

Perrin also gets the usual villager extras: small talk, opinions of the others, a daily greeting, friendship hearts and a gift at friendship 6.

## 6. Selling and cooking

- **Shipping crate:** fish can go into the farm's shipping crate with the crops and sell overnight, like everything else.
- **Tobin's kitchen:** four new packed meals, cooked from fish plus farm produce (one packed meal at a time, as now):

| Meal | Needs | Bonus for the next expedition |
|---|---|---|
| Grilled trout | 1 River Trout | +20 max health |
| Fisherman's stew | 2 minnows, 1 carrot, 1 turnip | Heal 15% more at the start of each hall |
| Eel pie | 1 River Eel, 1 wheat, 1 egg | +10% damage |
| Golden carp feast | 1 Golden Carp, 1 pumpkin | +25 max health and +5% damage |

## 7. Extras

- **Fishing journal:** a new "Fish" tab in the bag: every species grouped by rarity tier, how many caught and the biggest one; undiscovered fish show as "?".
- **Two new trophies**, added at the end of the trophy list so the existing ones keep their places:

| Trophy | How to earn it | Reward |
|---|---|---|
| Angler of the Silverrun | Catch 50 fish (any kind, junk doesn't count) | 150 crowns |
| Legend of the Deep | Catch a Legendary fish | 300 crowns |

- **Where they hang: on the chimney above the fireplace,** with the two badges already there, so they don't crowd the trophy board. The chimney then holds **four badges in a 2 x 2 block** (two rows of two). The chimney spot list in `js/home.js` (`CHIMNEY`) gets its rows spaced so the lower pair sits clear of the fireplace's mantel; checked with a screenshot of the cottage.
- **Villagers:** a few new lines (Tobin asks for fish, Pell brags about a pike, Wren wants to see the Moonfish).
- **Weather later:** rain could make bites come faster (only if weather is added; not part of this plan).

## 8. How it's built (for the code)

- **`js/fishing.js`** (new), loaded after `farm.js` and `village.js`: builds the Willow Landing scene, the gate zone in the village, Perrin, the shop, the fishing spots, the cast / bite / reel loop and the journal. It wraps the game's functions like the other modules do, and doesn't edit `game.js`.
- **`css/fishing.css`** (new): the reel bar and the catch banner, in the oak-and-brass theme.
- **Save:** `SAVE.fishing={rod, bait:{worm,cheese,fly}, caught:{fish:{n,best}}, ...}`. Fish are kept as items in `SAVE.farm.items`, so the shipping crate and Tobin's kitchen can use them with small changes in `farm.js`.
- **The river** is drawn as a looping animated water tile (8 frames) plus moving overlays (glints, ripples, lily pads, jumping fish), drawn only where the river is on screen. The ground, path and bank are baked into the area's background once, so the frame rate stays smooth (checked with the `performance-check` skill).
- **Touch screens:** a "Fish" button at the fishing spots; hold it to reel.
- **Tests:** a new `fishingtest.js` in the `story-playtest` skill: buy a rod, cast, hook, reel, catch each rarity, sell in the crate, cook at Tobin's, finish Perrin's quests, earn both trophies, and walk in and out of the area.

## 9. Order of work

1. **The area:** Willow Landing with the river, bank, dock, platform, shop and gate, using placeholder art from the game's existing sets. You can walk around and look.
2. **Fishing:** rods, bait, cast, bite, reel, catch, the bag and the journal.
3. **Selling, cooking and goals:** the shipping crate, Perrin buying fish, Tobin's new meals, Perrin's quests, and the two new trophies on the chimney.
4. **Art:** swap the placeholders for the new art as Codex makes it (the full list is in `docs/TASK-FISHING-ART.md`).

Each step stays local for you to try before it's pushed.
