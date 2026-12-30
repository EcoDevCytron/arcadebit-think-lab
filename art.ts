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
    export const LED_CUP = "#####" + "#####" + ".###." + "..#.." + ".###."

    // ---------- players ----------
    /** the colours a player can pick for their robot */
    export const AVATARS = [BLUE, ORANGE, GREEN, PINK, PURPLE, RED]

    // the player's robot, 16x16; colour 3 (blue) is swapped for the player's colour
    export const BOT = img`
        . . . . . . . 4 . . . . . . . .
        . . . . . . . 4 . . . . . . . .
        . . . . . . 4 4 4 . . . . . . .
        . . 3 3 3 3 3 3 3 3 3 3 3 . . .
        . 3 3 3 3 3 3 3 3 3 3 3 3 3 . .
        . 3 3 1 1 1 3 3 3 1 1 1 3 3 . .
        . 3 3 1 f f 3 3 3 1 f f 3 3 . .
        . 3 3 1 f f 3 3 3 1 f f 3 3 . .
        . 3 3 3 3 3 3 3 3 3 3 3 3 3 . .
        . 3 3 3 3 4 4 4 4 4 3 3 3 3 . .
        . . 3 3 3 3 3 3 3 3 3 3 3 . . .
        . . . . . 9 9 9 9 9 . . . . . .
        . . . 3 3 3 3 3 3 3 3 3 . . . .
        . . 3 3 3 a a 3 a a 3 3 3 . . .
        . . 3 3 3 3 3 3 3 3 3 3 3 . . .
        . . . 9 9 . . . . . 9 9 . . . .
    `

    /** the player's robot in their colour */
    export function bot(colour: number): Image {
        const im = BOT.clone()
        if (colour != BLUE) im.replace(BLUE, colour)
        return im
    }

    // the cup on the "all levels done" screen, 16x16
    export const CUP = img`
        . . 4 4 4 4 4 4 4 4 4 4 4 4 . .
        4 4 4 4 4 4 4 4 4 4 4 4 4 4 4 4
        4 . 4 4 4 4 4 4 4 4 4 1 4 4 . 4
        4 . 4 4 4 4 4 4 4 4 4 1 4 4 . 4
        4 . 4 4 4 4 4 4 4 4 1 4 4 4 . 4
        . 4 4 4 4 4 4 4 4 4 4 4 4 4 4 .
        . . 4 4 4 4 4 4 4 4 4 4 4 4 . .
        . . . 4 4 4 4 4 4 4 4 4 4 . . .
        . . . . 4 4 4 4 4 4 4 4 . . . .
        . . . . . . 7 4 4 7 . . . . . .
        . . . . . . . 4 4 . . . . . . .
        . . . . . . . 4 4 . . . . . . .
        . . . . . . 7 4 4 7 . . . . . .
        . . . . 7 7 7 7 7 7 7 7 . . . .
        . . . . 7 7 7 7 7 7 7 7 . . . .
        . . . 7 7 7 7 7 7 7 7 7 7 . . .
    `

    // a small cup on a finished game card, 9x7
    export const CUP_SMALL = img`
        4 4 4 4 4 4 4 4 4
        4 . 4 4 4 4 4 . 4
        . 4 4 4 4 4 4 4 .
        . . 4 4 4 4 4 . .
        . . . . 4 . . . .
        . . . 7 7 7 . . .
        . . 7 7 7 7 7 . .
    `

    // sound and screen panel icons, 9x9, white (drawn over a coloured tile)
    export const ICON_VOL = img`
        . . . . 1 . . . .
        . . . 1 1 . . 1 .
        1 1 1 1 1 . 1 . 1
        1 1 1 1 1 . . . 1
        1 1 1 1 1 . 1 . 1
        1 1 1 1 1 . . . 1
        1 1 1 1 1 . 1 . 1
        . . . 1 1 . . 1 .
        . . . . 1 . . . .
    `
    export const ICON_SUN = img`
        . . . . 1 . . . .
        . 1 . . . . . 1 .
        . . . 1 1 1 . . .
        . . 1 1 1 1 1 . .
        1 . 1 1 1 1 1 . 1
        . . 1 1 1 1 1 . .
        . . . 1 1 1 . . .
        . 1 . . . . . 1 .
        . . . . 1 . . . .
    `
}
