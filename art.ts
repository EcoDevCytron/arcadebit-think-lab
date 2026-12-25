// ============================================================
//  Colours (palette indexes from pxt.json), small pictures and
//  the 5x5 LED pictures. Same palette as BIT:QUEST, so the
//  Cytron Education logo (logo.ts) keeps its colours.
// ============================================================

namespace art {
    export const WHITE = 1
    export const RED = 2
    export const BLUE = 3        // Cytron blue
    export const YELLOW = 4
    export const GREEN = 5
    export const PINK = 6
    export const ORANGE = 7      // Cytron orange
    export const PURPLE = 8
    export const GREY = 9
    export const LIGHT = 10
    export const PANEL = 11
    export const BG = 12
    export const SKY = 13
    export const DBLUE = 14
    export const BLACK = 15

    /** one colour per puzzle game */
    export const GAME_COLOURS = [ORANGE, PINK, GREEN, PURPLE]

    export const STAR = img`
        . . . 4 . . .
        . . 4 4 4 . .
        4 4 4 4 4 4 4
        . 4 4 4 4 4 .
        . . 4 4 4 . .
        . 4 4 . 4 4 .
        4 4 . . . 4 4
    `
    export const STAR_OFF = img`
        . . . 9 . . .
        . . 9 9 9 . .
        9 9 9 9 9 9 9
        . 9 9 9 9 9 .
        . . 9 9 9 . .
        . 9 9 . 9 9 .
        9 9 . . . 9 9
    `
    export const LOCK = img`
        . . a a a . .
        . a . . . a .
        . a . . . a .
        a a a a a a a
        a a a 9 a a a
        a a a 9 a a a
        a a a a a a a
    `

    // ---------- Robot Route command icons, 10x10, white on a coloured tile ----------
    export const ICON_FWD = img`
        . . . . 1 1 . . . .
        . . . 1 1 1 1 . . .
        . . 1 1 1 1 1 1 . .
        . 1 1 . 1 1 . 1 1 .
        . . . . 1 1 . . . .
        . . . . 1 1 . . . .
        . . . . 1 1 . . . .
        . . . . 1 1 . . . .
        . . . . 1 1 . . . .
        . . . . . . . . . .
    `
    export const ICON_LEFT = img`
        . . 1 . . . . . . .
        . 1 1 . . . . . . .
        1 1 1 1 1 1 1 . . .
        . 1 1 1 1 1 1 1 . .
        . . 1 . . . 1 1 . .
        . . . . . . 1 1 . .
        . . . . . . 1 1 . .
        . . . . . . 1 1 . .
        . . . . . . 1 1 . .
        . . . . . . . . . .
    `
    export const ICON_RIGHT = img`
        . . . . . . . 1 . .
        . . . . . . . 1 1 .
        . . . 1 1 1 1 1 1 1
        . . 1 1 1 1 1 1 1 .
        . . 1 1 . . . 1 . .
        . . 1 1 . . . . . .
        . . 1 1 . . . . . .
        . . 1 1 . . . . . .
        . . 1 1 . . . . . .
        . . . . . . . . . .
    `
    export const ICON_FN = img`
        . . . . . . . . . .
        . . 1 1 1 1 1 1 . .
        . . 1 1 . . . . . .
        . . 1 1 . . . . . .
        . . 1 1 1 1 1 . . .
        . . 1 1 . . . . . .
        . . 1 1 . . . . . .
        . . 1 1 . . . . . .
        . . 1 1 . . . . . .
        . . . . . . . . . .
    `

    // ---------- 5x5 LED pictures ----------
    // each picture is 5 rows of 5, written row after row ("#" = on)
    export const LED_THINK = ".###." + "#...#" + "..##." + "....." + "..#.."
    export const LED_SMILE = "....." + ".#.#." + "....." + "#...#" + ".###."
    export const LED_TICK = "....." + "....#" + "...#." + "#.#.." + ".#..."
    export const LED_CROSS = "#...#" + ".#.#." + "..#.." + ".#.#." + "#...#"
    export const LED_STAR = "..#.." + "#####" + ".###." + ".#.#." + "#...#"
    /** robot facing up, right, down, left */
    export const LED_DIRS = [
        "..#.." + ".###." + "#.#.#" + "..#.." + "..#..",
        "..#.." + "...#." + "#####" + "...#." + "..#..",
        "..#.." + "..#.." + "#.#.#" + ".###." + "..#..",
        "..#.." + ".#..." + "#####" + ".#..." + "..#.."]
    export const LED_HEART_SMALL = ".#.#." + "#####" + "#####" + ".###." + "..#.."
    export const LED_BULB = ".###." + "#####" + ".###." + "..#.." + "..#.."
    export const LED_BULB_OFF = ".###." + "#...#" + ".###." + "..#.." + "..#.."
}
