# THINK:LAB: computational thinking puzzles on the ARCADE:BIT

Four puzzle games for the **Cytron ARCADE:BIT** (MakeCode Arcade). Each game trains one part of
computational thinking: **algorithms, patterns, decomposition and logic**. Each game has 8 levels that get
harder step by step, so there are 32 puzzles. Every level opens with a short tip. Finishing a level gives
1 to 3 stars and opens the next one. Text is in English and Bahasa Melayu.

**Status:**
* All 4 games and all 32 levels are playable.
* The logic tests and the simulator runs pass (see Tests).
* It has **not been played on a real ARCADE:BIT yet**.

| Home | Bahasa Melayu | Choose a puzzle | Levels |
|---|---|---|---|
| ![](docs/screenshots/01_home.png) | ![](docs/screenshots/02_home_bm.png) | ![](docs/screenshots/03_games.png) | ![](docs/screenshots/04_levels.png) |
| **Level tip** | **Robot Route** | **Robot Route: function F** | **What's Next?** |
| ![](docs/screenshots/05_intro.png) | ![](docs/screenshots/06_robot.png) | ![](docs/screenshots/07_robot_function.png) | ![](docs/screenshots/08_pattern.png) |
| **What's Next?: dots** | **Pixel Parts** | **Pixel Parts: castle** | **Lamp Logic** |
| ![](docs/screenshots/09_pattern_dots.png) | ![](docs/screenshots/10_parts.png) | ![](docs/screenshots/11_parts_castle.png) | ![](docs/screenshots/12_logic.png) |
| **Lamp Logic level 8** | **Stars** | **Pause (MENU)** | |
| ![](docs/screenshots/13_logic_8.png) | ![](docs/screenshots/14_result.png) | ![](docs/screenshots/15_pause.png) | |

The screenshots come from the simulator. Its screen is 160x120, so they don't show the controls help line,
which the ARCADE:BIT draws in its bottom 8 px.

## The four games

| Game | Thinking skill | What you do | Stars |
|---|---|---|---|
| **Robot Route** | Algorithm | Program a robot with FORWARD / TURN LEFT / TURN RIGHT. Collect every chip, then stop on the flag. From level 5 you also fill a function row **F**: one command in the main row runs all of F. | 3 stars if the program uses no more commands than the best possible. The best count was found by a search over every program. |
| **What's Next?** | Patterns | A row of 6 tiles has one gap. Pick the tile that fits from 3 choices. There are 5 questions per level. The patterns are colours, shapes, numbers that count up or down, turning arrows and dot counts. Later levels mix two rules, and in level 8 the gap can be anywhere in the row. | 3 stars with no mistakes, 2 with up to 2 mistakes. |
| **Pixel Parts** | Decomposition | Build the goal picture on a 5x5 grid by choosing which small parts make it. Some parts are decoys that don't belong. The 5x5 LEDs show the goal and flash your mix. | 3 stars if you press no more than the number of parts needed. |
| **Lamp Logic** | Logic | Switches feed AND / OR / NOT gates, which feed lamps. Flip switches until every lamp shows what its label asks (ON or OFF). Lit wires turn yellow, so you can follow the signal. | 3 stars with the fewest flips possible. |

## Playing

* **Home:** Play, or switch the language (English / Bahasa Melayu). The language and the stars are saved.
* **Choose a puzzle:** 4 cards, each with its stars out of 24.
* **Levels:** finishing a level (1-3 stars) opens the next one, and the best result is kept.
* **Controls:**
  * Each game shows its own controls on the bottom line.
  * **MENU** pauses a level: Resume, Restart, or Quit level.
* **Robot Route:**
  * LEFT/RIGHT moves between the slots.
  * UP/DOWN changes the command.
  * B clears a slot.
  * A runs the program, and B stops it.

## Files

| File | What it does |
|---|---|
| `main.ts`, `app.ts` | Start-up; the screens (home, games, levels, tip, play, pause, result) and buttons |
| `puzzle.ts` | The `Puzzle` base class that every game extends, button codes, stars |
| `robot.ts`, `g_robot.ts` | Robot Route: levels and the program runner / the game screen |
| `pattern.ts`, `g_pattern.ts` | What's Next?: question maker (7 pattern rules) / the game screen |
| `parts.ts`, `g_parts.ts` | Pixel Parts: levels / the game screen |
| `gates.ts`, `g_logic.ts` | Lamp Logic: circuits, wire layout, solver / the game screen |
| `info.ts` | Game names, skills, descriptions and the 32 level tips (English and BM) |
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
  robot, spotting patterns, combining shapes, logic gates). They don't copy any existing game's levels, characters,
  art or names.

## Tests

| Test | How | Result |
|---|---|---|
| Save packing (2,000 random cases), unlock rules, star rules | `npm test` | Pass |
| Robot Route: a separate solver (breadth-first search, plus every possible F of up to 4 commands) finds the best program for each level and checks the following. Every level is solvable within its slots. The par is the true best. Levels 5-8 can't be solved without F. The game's own runner agrees with the solver on 4,000 random programs. | same | Pass |
| What's Next?: 24,000 generated questions (3,000 per level). Each has exactly one correct choice, 3 different choices, tiles in range and the gap in the right place. | same | Pass |
| Pixel Parts: every level has exactly **one** set of parts that makes the goal | same | Pass (this check found 3 levels where a decoy hid inside the goal; they were fixed) |
| Lamp Logic: every circuit starts unsolved and can be solved. Gates only use earlier signals and every part is used. Boxes, lamps and labels fit on screen, and no wire crosses a box. | same | Pass |
| Every screen in English **and** BM: nothing is drawn off screen and every text fits | same | Pass |
| Random button mashing on all 32 levels in both languages: no crash, 1-3 stars | same | Pass |
| A perfect player gets 3 stars on all 32 levels; one pattern mistake gives 2 stars | same | Pass (54,479 checks in total) |
| Simulator, fresh save: menus, then level 1 of each game played through to its stars | the skill's `simbuild.sh` + `simrun.js` with `tests/sim-steps.json` | Pass, no errors, 22 screenshots checked by eye |
| Simulator tour (`tests/tour-hooks.ts` opens every level, in BM): the tip and the start of all 32 levels | same with `tests/sim-tour.json` (`node tools/sim-tour.js` writes both files) | Pass, no errors, 68 screenshots checked by eye |
| Hardware build | `npm run build` (cloud C++ cache) | Pass |
| Played on a real ARCADE:BIT (buttons, LEDs, sound, saving) | | **Not tested yet** |
| Bahasa Melayu wording checked by a native speaker | | **Not yet** |

## Trademarks

micro:bit is a trademark of the Micro:bit Educational Foundation. THINK:LAB is an independent Cytron product and
is not made, endorsed or sponsored by the Micro:bit Educational Foundation.
