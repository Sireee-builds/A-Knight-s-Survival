---
name: story-playtest
description: Play the real game code through its stories without a browser, to check that a change didn't break a chapter, a quest, saving or a map. Runs a Node harness (fake browser and canvas) with tests for the name screen, Chapter 2, the Kindling Road (Chapter 3), the road-north tree barrier, the Quarry Camp layout and the Seed of Sorrow. Use after any change to story, quest, map, combat or save code, and when writing a new test for a new feature.
---

# Story playtest

`verify-game` checks that the files exist and load. This skill checks that the game still **plays**: it loads every script from `index.html` into Node with a fake browser, then drives the game loop and the real story functions.

## Run it

From the repository root (Node 18+, no packages to install):

```bash
node .agents/skills/story-playtest/scripts/run_all.js            # every test
node .agents/skills/story-playtest/scripts/run_all.js kroad      # tests whose name starts with "kroad"
```

It prints `pass`/`FAIL` per test and exits non-zero if any failed; a failing test's full output is shown so you can see which step went wrong. Each test prints its own numbered steps, so read the output, not only the summary: a test passes when nothing crashed, but the steps also show whether the story reached the right state.

| Test | What it plays |
|---|---|
| `nametest.js` | The game can't start without a name; a save with progress but no name asks for one |
| `ch2test.js` | Chapter 2 in order: Wenna, Aldous and the shrine, the bandit camp, Teo's satchel to Mira, the thorns |
| `kroadtest2.js` | The Kindling Road: camps and clues, the bridge, the quarry waves, Rook (fought or spared), walking Milo home, an old save |
| `northtest.js` | The trees on the road north close it until all three clues are found, with no way around |
| `quarrytest.js` | The Quarry Camp and Charcoal Pits art: the cage, campfire and clue spot can be reached, and no wave foe spawns inside a wall |
| `seedtest.js` | The Seed of Sorrow only appears after Chapter 3, through Hale and Aldous |

## Writing a test

Copy the shape of an existing test in `scripts/tests/`:

```js
const {run}=require('../harness.js');const log=(...a)=>console.log(...a);
setTimeout(()=>{try{               // let the fake images "load" first
 run(`SAVE.heroName='Test';document.getElementById('startBtn').click()`);
 run(`for(const id of['pick','dlg','summary','pause','title','heroCreate'])if(document.getElementById(id))document.getElementById(id).hidden=true;G.modal=false;transition=f=>f()`);
 // ...set up the save, call the real functions, log what you check...
 log('ERRORS:',run('(globalThis.__errs||[]).join("; ")')||'none');
}catch(e){log('TEST ERROR',e.stack)}process.exit(0)},300);
```

`run(code)` evaluates code inside the game, so anything global in the game (`SAVE`, `G`, `P`, `RUN`, `TW`, `EASTWARD_RESCUE`, `MAIN_STORY`…) can be read or called. Print a line per step, and end with the `ERRORS:` line.

## Traps that cost time before

- **The name screen.** A save without `SAVE.heroName` opens the name screen instead of starting. Set `SAVE.heroName` before clicking `startBtn`. To test the name screen itself, its "Begin" waits on real timers, so run them at once during the click:
  `const _st=setTimeout;setTimeout=f=>{f();return 0};try{/* click hcBegin */}finally{setTimeout=_st}`
- **Overlays default to "shown".** In the fake page, elements without `hidden` count as visible, so hide `pick`, `dlg`, `summary`, `pause` and `settings` after starting, as above.
- **`G.modal` won't turn off.** Setting `G.modal=false` re-checks what is on screen with `document.querySelector('.overlay:not([hidden])…')`, which the fake page always answers. When a test needs to walk or trigger zones, replace that lookup (see `seedtest.js`):
  `document.querySelector=s=>s.includes(':not([hidden])')?(['dlg','pick'].some(id=>document.getElementById(id).hidden===false)?{}:null):q(s)`
- **Timers never fire inside one synchronous test.** Story steps that wait with `setTimeout` won't happen while the test runs. Game code that must happen during play should use frame timers (counted in `update(dt)`), which tests can advance with `update(1/60)`.
- **Random fights.** Boss fights, crits and drops are random, so a check like "the player still has health after 2 seconds" can fail now and then. Check the outcome (state, flags), not exact numbers, or run the test twice before calling it broken.
- **Regex inside `run(\`…\`)`.** The test's code is a template string, so a backslash in a regex must be doubled (`/not\\(/`) or avoided (`s.includes(...)`).
- **Reachability checks.** To prove a place can (or can't) be reached, flood-fill a grid with `pointInWalls(x,y)` (see `northtest.js` and `quarrytest.js`); it's much more reliable than moving the player with keys.
