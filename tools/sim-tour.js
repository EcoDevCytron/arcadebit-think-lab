// Writes the simulator step files (see simrun.js in the ARCADE:BIT GameDev skill):
//   tests/sim-steps.json  a fresh save in English: menus, then level 1 of every game played to its result
//   tests/sim-tour.json   with tests/tour-hooks.ts (every level open, Bahasa Melayu): the tip and the
//                         start of all 48 levels, and a REPEAT program run in Robot Route level 9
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
    // Robot Route level 1: three steps forward
    ...K(A), ...W(300), ...S("04_levels"),
    ...K(A), ...W(300), ...S("05_intro"),
    ...K(A), ...W(400), ...S("06_robot"),
    ...K(U), ...K(R), ...K(U), ...K(R), ...K(U), ...W(200), ...S("07_robot_program"),
    ...K(A), ...W(800), ...S("08_robot_running"),
    ...W(3200), ...S("09_robot_solved"), ...W(3000), ...S("09b_robot_still_solved"),
    ...K(A), ...W(400), ...S("10_robot_result"),
    ...K(A), ...W(300), ...K(A), ...W(400), ...S("11_robot_l2"),
    ...MENU, ...S("12_pause"), ...K(D, 2), ...K(A), ...W(300), ...K(B), ...W(300),
    // What Comes Next? level 1: one answer (questions are random)
    ...K(R), ...K(A), ...W(300), ...K(A), ...W(300), ...K(A), ...W(400), ...S("13_pattern"),
    ...K(R), ...K(A), ...W(200), ...S("14_pattern_answer"),
    ...QUIT, ...K(B), ...W(300),
    // Pixel Parts level 1: parts 1 and 2
    ...K(L), ...K(D), ...K(A), ...W(300), ...K(A), ...W(300), ...K(A), ...W(400), ...S("15_parts"),
    ...K(A), ...W(200), ...S("16_parts_one"),
    ...K(R), ...K(A), ...W(1800), ...S("17_parts_solved"),
    ...K(A), ...W(400), ...S("18_parts_result"), ...K(B), ...W(300), ...K(B), ...W(300),
    // Bug Hunt level 1 (the bug is random): the start, then the cursor moved
    ...K(R), ...K(A), ...W(300), ...K(A), ...W(300), ...S("19_bugs_intro"), ...K(A), ...W(400), ...S("20_bugs"),
    ...K(L), ...K(L), ...W(200), ...S("21_bugs_cursor"),
    ...QUIT, ...K(B), ...W(300),
    ...S("22_games_stars"),
]
fs.writeFileSync(__dirname + "/../tests/sim-steps.json", JSON.stringify(steps))

// the tour: all levels open (cursor starts on level 12)
const tour = [...W(4000), ...K(A), ...W(300)]
const MOVE = [[], [R], [L, D], [R]]          // games screen: from game g-1 to game g
const NAMES = ["robot", "pattern", "parts", "bugs"]
for (let g = 0; g < 4; g++) {
    for (const k of MOVE[g]) tour.push(...K(k))
    const base = 100 + g * 30
    tour.push(...K(A), ...W(300), ...S(`${base}_${NAMES[g]}_levels`), ...K(R))
    for (let l = 0; l < 12; l++) {
        const n = base + 1 + l * 2
        tour.push(...K(A), ...W(300), ...S(`${n}_${NAMES[g]}_${l + 1}_tip`))
        tour.push(...K(A), ...W(500), ...S(`${n + 1}_${NAMES[g]}_${l + 1}`))
        if (g == 0 && l == 8) {
            // REPEAT: FORWARD FORWARD, three times
            tour.push(...K(U), ...K(R), ...K(U), ...K(R), ...K(R), ...K(U), ...K(U), ...W(200), ...S(`${n + 1}b_robot_9_repeat`))
            tour.push(...K(A), ...W(1500), ...S(`${n + 1}c_robot_9_running`), ...W(3500), ...S(`${n + 1}d_robot_9_solved`))
            tour.push(...K(A), ...W(400), ...K(B), ...W(300), ...K(R))
            continue
        }
        tour.push(...QUIT, ...K(R))
    }
    tour.push(...K(B), ...W(300))
}
fs.writeFileSync(__dirname + "/../tests/sim-tour.json", JSON.stringify(tour))
console.log(steps.length + " + " + tour.length + " steps")
