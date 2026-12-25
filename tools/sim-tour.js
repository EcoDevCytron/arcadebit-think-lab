// Writes the simulator step files (see simrun.js in the ARCADE:BIT GameDev skill):
//   tests/sim-steps.json  a fresh save in English: menus, then level 1 of every game played to its result
//   tests/sim-tour.json   with tests/tour-hooks.ts (every level open, Bahasa Melayu): the tip and the
//                         start of all 32 levels
// Usage: node tools/sim-tour.js
const fs = require("fs")
const K = (k, n) => Array.from({ length: n || 1 }, () => [["key", 0, k], ["wait", 120]]).flat()
const W = ms => [["wait", ms]]
const S = name => [["shot", 0, name]]
const A = "Space", B = "KeyX", U = "ArrowUp", D = "ArrowDown", L = "ArrowLeft", R = "ArrowRight"
const MENU = [["click", 0, "menu"], ...W(300)]
const QUIT = [...MENU, ...K(D, 2), ...K(A), ...W(300)]      // pause, "quit level": back to the levels

const steps = [
    ...W(4000), ...S("01_home"),
    ...K(D), ...K(A), ...W(300), ...S("02_home_bm"), ...K(A), ...K(U),
    ...K(A), ...W(300), ...S("03_games"),
    // Robot Route level 1: four steps forward
    ...K(A), ...W(300), ...S("04_levels"),
    ...K(A), ...W(300), ...S("05_intro"),
    ...K(A), ...W(400), ...S("06_robot"),
    ...K(U), ...K(R), ...K(U), ...K(R), ...K(U), ...K(R), ...K(U), ...W(200), ...S("07_robot_program"),
    ...K(A), ...W(800), ...S("08_robot_running"),
    ...W(3200), ...S("09_robot_result"),
    ...K(A), ...W(300), ...K(A), ...W(400), ...S("10_robot_l2"),
    ...MENU, ...S("11_pause"), ...K(D, 2), ...K(A), ...W(300), ...K(B), ...W(300),
    // What Comes Next? level 1: one answer (questions are random)
    ...K(R), ...K(A), ...W(300), ...K(A), ...W(300), ...K(A), ...W(400), ...S("12_pattern"),
    ...K(R), ...K(A), ...W(200), ...S("13_pattern_answer"),
    ...QUIT, ...K(B), ...W(300),
    // Pixel Parts level 1: parts 1 and 2
    ...K(L), ...K(D), ...K(A), ...W(300), ...K(A), ...W(300), ...K(A), ...W(400), ...S("14_parts"),
    ...K(A), ...W(200), ...S("15_parts_one"),
    ...K(R), ...K(A), ...W(300), ...S("16_parts_done"),
    ...W(1800), ...S("17_parts_result"), ...K(B), ...W(300), ...K(B), ...W(300),
    // Lamp Logic level 1: both switches on
    ...K(R), ...K(A), ...W(300), ...K(A), ...W(300), ...K(A), ...W(400), ...S("18_logic"),
    ...K(A), ...W(200), ...S("19_logic_one"),
    ...K(D), ...K(A), ...W(300), ...S("20_logic_done"),
    ...W(1800), ...S("21_logic_result"), ...K(B), ...W(300), ...K(B), ...W(300),
    ...S("22_games_stars"),
]
fs.writeFileSync(__dirname + "/../tests/sim-steps.json", JSON.stringify(steps))

// the tour: all levels open (cursor starts on level 8)
const tour = [...W(4000), ...K(A), ...W(300)]
const MOVE = [[], [R], [L, D], [R]]          // games screen: from game g-1 to game g
const NAMES = ["robot", "pattern", "parts", "logic"]
for (let g = 0; g < 4; g++) {
    for (const k of MOVE[g]) tour.push(...K(k))
    tour.push(...K(A), ...W(300), ...S(`${30 + g * 20}_${NAMES[g]}_levels`), ...K(R))
    for (let l = 0; l < 8; l++) {
        tour.push(...K(A), ...W(300), ...S(`${31 + g * 20 + l * 2}_${NAMES[g]}_${l + 1}_tip`))
        tour.push(...K(A), ...W(500), ...S(`${32 + g * 20 + l * 2}_${NAMES[g]}_${l + 1}`))
        tour.push(...QUIT, ...K(R))
    }
    tour.push(...K(B), ...W(300))
}
fs.writeFileSync(__dirname + "/../tests/sim-tour.json", JSON.stringify(tour))
console.log(steps.length + " + " + tour.length + " steps")
