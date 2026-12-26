# THINK:LAB: computational thinking puzzles on the ARCADE:BIT

Four puzzle games for the **Cytron ARCADE:BIT** (MakeCode Arcade). Each game trains one part of
computational thinking: **algorithms, patterns, decomposition and debugging**. Each game has 12 levels that
start very easy and get harder slowly, so there are 48 puzzles. Every level opens with a short tip. When a
puzzle is solved it stays on the screen until A is pressed, so players can look at their answer; then the
stars (1 to 3) are shown and the next level opens. Text is in English and Bahasa Melayu.

**Changes in version 0.2 (from teachers' feedback):**
* Lamp Logic was too hard for young children. It is kept for vol 2 in [`vol2/`](vol2/) and replaced by
  **Bug Hunt**, a pixel game.
* 12 levels per game instead of 8, with more easy levels before new ideas.
* Robot Route: the function **F** is gone. Levels 1-8 are plain steps, turns, chips and walls. Levels 9-12
  add **REPEAT**: the robot does the whole row again, 1 to 5 times.
* What's Next?: counting appears in only 2 levels (dots in level 7, small numbers in level 9). The other
  levels use colours, shapes, arrows and a new moving-pixel pattern.
* A solved puzzle waits for A before the stars are shown.
* Saves use new keys (`tl_t0`..`tl_t3`), so stars from version 0.1 start again at zero.

**Status:**
* All 4 games and all 48 levels are playable.
* The logic tests and the simulator runs pass (see Tests).
* It has **not been played on a real ARCADE:BIT yet**.

| Home | Bahasa Melayu | Choose a puzzle | Levels |
|---|---|---|---|
| ![](docs/screenshots/01_home.png) | ![](docs/screenshots/02_home_bm.png) | ![](docs/screenshots/03_games.png) | ![](docs/screenshots/04_levels.png) |
| **Level tip** | **Robot Route** | **Solved: waits for A** | **Stars** |
| ![](docs/screenshots/05_intro.png) | ![](docs/screenshots/06_robot.png) | ![](docs/screenshots/07_robot_solved.png) | ![](docs/screenshots/08_result.png) |
| **Robot Route: REPEAT (BM)** | **What's Next?** | **What's Next?: pixels (BM)** | **Pixel Parts** |
| ![](docs/screenshots/09_robot_repeat.png) | ![](docs/screenshots/10_pattern.png) | ![](docs/screenshots/11_pattern_pixels.png) | ![](docs/screenshots/12_parts.png) |
| **Pixel Parts: castle (BM)** | **Bug Hunt** | **Bug Hunt: colour (BM)** | **Pause (MENU)** |
| ![](docs/screenshots/13_parts_castle.png) | ![](docs/screenshots/14_bugs.png) | ![](docs/screenshots/15_bugs_colour.png) | ![](docs/screenshots/16_pause.png) |

The screenshots come from the simulator. Its screen is 160x120, so they don't show the controls help line,
which the ARCADE:BIT draws in its bottom 8 px.

## The four games

| Game | Thinking skill | What you do | Stars |
|---|---|---|---|
| **Robot Route** | Algorithm | Program a robot with FORWARD / TURN LEFT / TURN RIGHT. Collect every chip, then stop on the flag. Levels 1-8 build up slowly: forward only, then turns, then chips and walls. Levels 9-12 add **REPEAT**: a purple box after the row sets how many times (1-5) the robot does the whole row. | 3 stars if the program uses no more commands than the best possible (the repeat number is free). The best count was found by a search over every program. |
| **What's Next?** | Patterns | A row of 6 tiles has one gap. Pick the tile that fits from 3 choices. There are 5 questions per level. The patterns are colours and shapes taking turns, repeats in threes, A A B, a pixel walking around a square and turning arrows. Only level 7 (dots) and level 9 (small numbers) use counting. Later levels mix rules, and in level 12 the gap can be anywhere in the row. | 3 stars with no mistakes, 2 with up to 2 mistakes. |
| **Pixel Parts** | Decomposition | Build the goal picture on a 5x5 grid by choosing which small parts make it. Some parts are decoys that don't belong. The 5x5 LEDs show the goal and flash your mix. | 3 stars if you press no more than the number of parts needed. |
| **Bug Hunt** | Debugging | The computer copied a pixel picture, but some pixels came out wrong. Compare the copy with the goal, move the cursor to each wrong pixel and press A to fix it. Levels 1-3 are 5x5 pictures (also on the LEDs) with 1-2 bugs; levels 4-12 are 8x8 colour pictures with 2-5 bugs. In levels 8, 10 and 12 the bugs are only wrong colours. The bugs are in new places every time. | 3 stars if you never tap a pixel that was right, 2 stars with up to 2 such taps. |

## Playing

* **Home:** Play, or switch the language (English / Bahasa Melayu). The language and the stars are saved.
* **Choose a puzzle:** 4 cards, each with its stars out of 36.
* **Levels:** finishing a level (1-3 stars) opens the next one, and the best result is kept.
* **Controls:**
  * Each game shows its own controls on the bottom line.
  * **MENU** pauses a level: Resume, Restart, or Quit level.
* **Solved:** the puzzle stays on the screen with a green "Solved! Press A" ribbon. A shows the stars.
* **Robot Route:**
  * LEFT/RIGHT moves between the slots (and, in levels 9-12, the REPEAT box after them).
  * UP/DOWN changes the command, or the number of times on the REPEAT box.
  * B clears a slot.
  * A runs the program, and B stops it.
* **Bug Hunt:** the D-pad moves the cursor on the copy, and A fixes the pixel under it.

## Files

| File | What it does |
|---|---|
| `main.ts`, `app.ts` | Start-up; the screens (home, games, levels, tip, play, pause, result) and buttons |
| `puzzle.ts` | The `Puzzle` base class that every game extends, button codes, stars |
| `robot.ts`, `g_robot.ts` | Robot Route: levels and the program runner / the game screen |
| `pattern.ts`, `g_pattern.ts` | What's Next?: question maker (10 pattern rules) / the game screen |
| `parts.ts`, `g_parts.ts` | Pixel Parts: levels / the game screen |
| `bugs.ts`, `g_bugs.ts` | Bug Hunt: the 12 pictures and the bug maker / the game screen |
| `vol2/` | Lamp Logic, kept for THINK:LAB vol 2 (not built) |
| `info.ts` | Game names, skills, descriptions and the 48 level tips (English and BM) |
| `save.ts` | Stars (2 bits per level) and language in the ARCADE:BIT settings |
| `ui.ts`, `txt.ts` | Drawing helpers, the 3x5 font for the help line / text in two languages, word wrap |
| `art.ts`, `logo.ts`, `sfx.ts`, `leds.ts` | Colours and icons, the Cytron Education logo, sounds, the 5x5 LEDs |
| `assets/cytron-education-logo.png` | Logo source; `tools/make_logo.py` turns it into `logo.ts` |
| `hw/arcadebit/` | The ARCADE:BIT hardware package (unchanged, checksum-checked) |
| `tests/` | Logic tests, simulator steps, the tour hook |
| `tools/` | Simulator step generator, logo maker, screenshot crop and contact sheets, CI tools |
| `ThinkLab-ARCADEBIT.hex` | The built game: copy it to the ARCADE:BIT drive |

## How it is built

* MakeCode Arcade TypeScript (Static TypeScript), with the `hw/arcadebit` package left unchanged.
* Drawing uses one persistent 160x128 canvas, redrawn only when something changes.
* Every sentence is `txt.T("English", "Bahasa Melayu")`, so both languages stay side by side.
* Build: `npm run build`. It needs `node_modules` linked to the MakeCode toolchain; see the GameDev skill's `toolchain.md`.
* GitHub Actions builds and tests every push (`.github/workflows/build.yml`, self-contained with `tools/ci`).
* All puzzles, artwork, icons and sounds were made for THINK:LAB. The games use general puzzle ideas (programming a
  robot, spotting patterns, combining shapes, spotting differences). They don't copy any existing game's levels, characters,
  art or names.

## Tests

| Test | How | Result |
|---|---|---|
| Save packing (2,000 random cases, 12 levels in 24 bits), unlock rules, star rules | `npm test` | Pass |
| Robot Route: a separate solver finds the best program for each level and checks the following. Every level is solvable within its slots and the par is the true best (breadth-first search for levels 1-8; every row up to the slot count with REPEAT 1-5 for levels 9-12). REPEAT appears only in levels 9-12, and those can't be solved without it. The game's own runner agrees with the solver on 4,000 random programs. | same | Pass |
| What's Next?: 36,000 generated questions (3,000 per level). Each has exactly one correct choice, 3 different choices, tiles in range and the gap in the right place. Counting tiles (numbers, dots) appear in levels 7 and 9 only. | same | Pass |
| Pixel Parts: every level has exactly **one** set of parts that makes the goal | same | Pass |
| Bug Hunt: every picture has the right size and colours, and 6,000 generated copies each have exactly the level's number of bugs (only colour changes in the "wrong colour" levels). Fixing every bug gives the goal. | same | Pass |
| Every screen in English **and** BM: nothing is drawn off screen and every text fits | same | Pass |
| Random button mashing on all 48 levels in both languages: no crash, 1-3 stars | same | Pass |
| A perfect player gets 3 stars on all 48 levels; one pattern mistake or one wrong Bug Hunt tap gives 2 stars | same | Pass |
| A solved puzzle stays on screen (other buttons and MENU do nothing), the stars are saved already, and A shows them | same | Pass (84,564 checks in total) |
| Simulator, fresh save: menus, then level 1 of each game, with the solved screen and the stars | the skill's `simbuild.sh` + `simrun.js` with `tests/sim-steps.json` | Pass, no errors, screenshots checked by eye |
| Simulator tour (`tests/tour-hooks.ts` opens every level, in BM): the tip and the start of all 48 levels, plus a REPEAT program run in Robot Route level 9 | same with `tests/sim-tour.json` (`node tools/sim-tour.js` writes both files) | Pass, no errors, screenshots checked by eye |
| Hardware build | `npm run build` (cloud C++ cache) | Pass |
| Played on a real ARCADE:BIT (buttons, LEDs, sound, saving) | | **Not tested yet** |
| Bahasa Melayu wording checked by a native speaker | | **Not yet** |

## Trademarks

micro:bit is a trademark of the Micro:bit Educational Foundation. THINK:LAB is an independent Cytron product and
is not made, endorsed or sponsored by the Micro:bit Educational Foundation.
