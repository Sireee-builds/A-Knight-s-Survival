# Generated update artwork

62 individually generated PNG files, 56 checklist files and 6 optional polish sheets. Built-in image_gen was used one file at a time, with existing in-game art as references. Every selected source and its prompt is in assets/incoming. Revised cutout prompts are saved beside the original prompts. The packed game sheets are in assets/updates, with exact cell sizes and frame bounds in manifest.json.

The runtime uses local PNGs for Thornwood terrain, paths, trees, structures, characters, all ten new foes, combat effects, gear, trophies, cottage improvements, stats, level-up and alternate weapon attacks. No artwork API or external hosting is used by the running game. Image creation used the cloud generator as authorized.

Two prepared library assets are deliberately not drawn: tw_stream is for the checklist's later stream area, which has no existing map placement; tw_rootring is an attack warning and remains disabled because indicators were removed. The first two warning frames in tw_spikes are also unused; only the eruption is drawn.

Frames use a shared scale and fixed feet baseline, nearest-neighbor packing and binary transparency. Action sequences follow their actual action timers, with no looping throw/release during a single wind-up. Direction-specific sheets preserve facing; front-facing special moves are used only while facing down. Existing character movement and combat timings remain in the game modules. The original 61-file art library is preserved separately.

Audio is unchanged: this artwork delivery contains PNGs, not new recorded sound/music. The game retains its existing synthesized local audio.

To repack a generated source: python tools/pack_update_asset.py assets/incoming/NAME.png NAME (requires Pillow and numpy). Spec metadata is project-local in assets/updates/pack-specs.json. The optional alternate attack sheets are wired to equipped weapon type. The alpha and dimensions of all packed images were validated; runtime checks were run with remote requests blocked in an isolated browser save.

The trophy library now has 23 emblems. Legend of Thornwick (lv50) is appended at index 22 and pays 300 crowns once. Cell 23 remains empty. The 22 earlier emblems keep their indices. Higher-resolution interface sheets use assets/ui; the compact game sprites remain available.
