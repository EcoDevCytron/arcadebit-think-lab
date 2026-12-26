# Saved for THINK:LAB vol 2

**Lamp Logic** (logic gates: AND, OR, NOT, switches and lamps) was in THINK:LAB vol 1 as game 4.
Teachers found it too hard for young children, so it was taken out and kept here for a later volume.

* `gates.ts`: the circuits, wire layout and the solver (pure logic).
* `g_logic.ts`: the game screen (extends `Puzzle`).

These files are **not** in `pxt.json`, so they are not built. To bring the game back, add both files to
`pxt.json`, add `G_LOGIC` in `puzzle.ts` and its case in `app.makePuzzle`, and add its names and tips in
`info.ts`. The last vol 1 version that had it is commit 57a80f2, which also has its tests (the "Lamp Logic"
section of `tests/logic.test.js`) and the `LED_BULB` pictures in `art.ts`.
