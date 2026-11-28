# Task: art for fishing at Willow Landing

Art for the fishing plan in `docs/FISHING-PLAN.md` (the mock-up of the area is `docs/fishing/willow_landing_mockup.png`). Save the images on this computer as usual; the owner has Claude cut them out and add them to the game.

**Style:** match the game's existing art: top-down three-quarter view, crisp detailed pixel-art look, dark outlines, warm forest palette. **Background:** solid magenta (#FF00FF) for everything except ground and water tiles. **Size:** generate large (about 1024-1536 px sheets); the game cuts them out at high resolution.

## A. River and bank

| # | Asset | Frames | Notes |
|---|---|---|---|
| 1 | River water tile | 8 (looping) | Seamless square tile of deep blue-green river water flowing left, soft current lines and light glints. Must tile in every direction and loop smoothly from the last frame back to the first |
| 2 | Riverbank edge | 2 variants | Seamless horizontal strip: grass on top, a muddy bank with pebbles, then shallow water fading into the river. Must join end to end |
| 3 | Shallows foam | 4 (looping) | Thin white foam and ripples along the bank, to lay over the bank edge |
| 4 | Reeds and cattails | 4 clusters (+ 2-frame sway each) | Clumps of green reeds and brown cattails at the water's edge |
| 5 | Lily pads | 3 | Lily pads, one with a pink flower, one with a frog |
| 6 | River rocks | 3 | Mossy rocks sticking out of the water, with a ripple ring |
| 7 | Jumping fish | 6 (one jump) | A small silver fish leaping out of the water and splashing back |
| 8 | Splash and ripple rings | 6 + 6 | Water splash burst; expanding ripple rings |

## B. Dock, platform and boat

| # | Asset | Frames | Notes |
|---|---|---|---|
| 9 | Dock pieces | 3 | Weathered wooden dock seen from above: a straight walkway section (repeatable), a square end platform with a post and a coiled rope, and the bank end with two short posts |
| 10 | Bank platform | 1 | A small square wooden fishing platform built on the riverbank, with a stool and a bucket |
| 11 | Rowboat | 2 (bobbing) | A small wooden rowboat with oars, tied with a rope |

## C. Woods and land

| # | Asset | Frames | Notes |
|---|---|---|---|
| 12 | Willow trees | 2 | Large weeping willows with long hanging branches, for the bank (the area's namesake) |
| 13 | Gate and signpost | 2 | A gap in a wooden fence with a signpost reading-arrow "Willow Landing" (no text needed, the game adds it), and the matching return sign |
| 14 | Path props | 4 | A bench, a stump with an axe, a flower patch, a fish-drying rack |

## D. Perrin's Bait & Tackle

| # | Asset | Frames | Notes |
|---|---|---|---|
| 15 | Tackle shop hut | 1 | A small riverside hut with an open counter, fishing rods on a rack, a net hung on the wall, a bait barrel, a hanging fish sign. One building |
| 16 | Perrin (NPC) walk sheet | 3 x 4 | An old fisherman: grey beard, bucket hat, patched blue-green coat, rubber boots, a pipe. 3 walking frames per row, 4 rows facing down, left, right, up (same layout as the village residents) |
| 17 | Perrin portrait | 1 | Head and shoulders, matching the other dialogue portraits, plain dark background |

## E. The knight fishing

| # | Asset | Frames | Notes |
|---|---|---|---|
| 18 | Knight fishing sheet | rows: cast (4), wait (2), bite/strike (2), reel (2), hold up the catch (2) | The same knight as the hero sprites (armor, red cape), holding a wooden fishing rod, facing down toward the water; plus the same rows facing right (the game mirrors it for left). Same scale and feet position as the hero sheets |
| 19 | Fishing line, bobber | bobber 3 (floating, dipping, splash) | A red and white bobber; the line is drawn by the game |

## F. Items and icons (inventory, shop, catch banner)

| # | Asset | Frames | Notes |
|---|---|---|---|
| 20 | Fish icons | 10 fish + 2 junk | Side view, each on its own, sized so the rarer fish look grander. **Common:** Minnow (tiny silver fish), Perch (green-gold with dark stripes and a spiny fin). **Uncommon:** River Trout (speckled, pink side stripe), Silver Carp (big silver scales). **Rare:** Pike (long, mottled green, toothy jaw), River Eel (long, dark, slick). **Epic:** Golden Carp (shining gold scales, flowing fins, a soft glow), Moonfish (pale blue-white, softly glowing, crescent-shaped tail). **Legendary:** Old Mother Sturgeon (huge, ancient, armored bony plates, long whiskers, moss on its back), Crowned Salmon (large red-and-silver salmon with a crown-shaped golden crest on its head, glowing faintly). **Junk:** an old boot with weed, a tangle of weed |
| 20b | Rarity frames | 5 | A square icon frame for each tier, in the oak-and-brass style with a coloured gem and trim: grey-white (Common), green (Uncommon), blue (Rare), purple (Epic), gold with a small crown (Legendary). Used behind fish icons in the bag, journal and catch banner |
| 20c | Catch banner | 2 | A wide ribbon banner for a new catch; a grander gold version with rays for a Legendary catch |
| 21 | Rods and bait icons | 6 | Willow rod, Ash rod, Iron-ringed rod; a tin of worms, a wedge of cheese bait, a jar of glowing flies |
| 22 | New meal icons | 4 | Grilled trout on a plate, fisherman's stew in a bowl, eel pie, golden carp feast on a platter (same style as the existing meal icons) |
| 23 | Fishing journal icon | 1 | A small leather journal with a fish embossed on the cover |
| 23b | Trophy badges | 2 | Shields in the same style and size as the existing trophy-wall badges: **Angler of the Silverrun** (a leaping fish over crossed rods, the number 50 on a ribbon) and **Legend of the Deep** (a golden sturgeon curled around a crown, gold rim) |
| 23c | Perrin's quest items | 2 | Perrin's stolen lure (a shiny spoon lure), and Perrin's lucky hat (a battered bucket hat with flies pinned to the band) |

## G. Interface

| # | Asset | Frames | Notes |
|---|---|---|---|
| 24 | Reel bar | 5 pieces | Vertical oak-and-brass frame (top, middle, bottom), the green catch zone, a small fish marker; matching the game's tavern UI |
| 25 | Bite mark | 2 | A gold "!" burst that pops above the knight |

## H. Sounds (optional)

The game makes its sounds in code, so these can be made there if no recordings come: cast whoosh, bobber plop, bite tug, reel clicking (loop), catch splash, a gentle river ambience loop, and birdsong for the woods.
