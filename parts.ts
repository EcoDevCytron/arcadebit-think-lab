// ============================================================
//  Pixel Parts rules (pure logic, tested in Node).
//  DECOMPOSITION: a 5x5 picture is made of a few small parts.
//  Pick exactly the parts that rebuild it; some parts don't
//  belong. Pictures are 25 characters, row after row, "#" = on.
//  The goal is the parts in `answer` put on top of each other.
//  The tests check that exactly one set of parts makes the goal.
// ============================================================

namespace parts {
    export class Level {
        constructor(public name: string, public nameMs: string, public parts: string[], public answer: number[]) { }
    }

    const E = "....."   // an empty row

    export const LEVELS: Level[] = [
        // a plus: a line across and a line down
        new Level("Plus", "Tambah", [
            E + E + "#####" + E + E,
            "..#.." + "..#.." + "..#.." + "..#.." + "..#..",
            "#...." + ".#..." + "..#.." + "...#." + "....#",
        ], [0, 1]),
        // the letter T: the top bar and the stem (not the bottom bar)
        new Level("Letter T", "Huruf T", [
            "#####" + E + E + E + E,
            E + "..#.." + "..#.." + "..#.." + "..#..",
            E + E + E + E + "#####",
        ], [0, 1]),
        // a box: top and bottom, left and right side
        new Level("Box", "Kotak", [
            "#####" + E + E + E + "#####",
            E + E + "..#.." + E + E,
            "#...#" + "#...#" + "#...#" + "#...#" + "#...#",
        ], [0, 2]),
        // a smiley: eyes and a smile (not the frown, not the nose)
        new Level("Smile", "Senyum", [
            E + ".#.#." + E + E + E,
            E + E + E + ".###." + "#...#",
            E + E + "..#.." + E + E,
            E + E + E + "#...#" + ".###.",
        ], [0, 3]),
        // the letter H: two sides and the middle bar (not the top bar)
        new Level("Letter H", "Huruf H", [
            "#...." + "#...." + "#...." + "#...." + "#....",
            "#####" + E + E + E + E,
            "....#" + "....#" + "....#" + "....#" + "....#",
            E + E + "#####" + E + E,
        ], [0, 2, 3]),
        // a tree: leaves and a trunk
        new Level("Tree", "Pokok", [
            "#...#" + "#...#" + E + E + E,
            "..#.." + ".###." + "#####" + E + E,
            E + E + E + "#...#" + "#####",
            E + E + E + "..#.." + "..#..",
        ], [1, 3]),
        // a house: the roof, the walls, the door (not the chimney)
        new Level("House", "Rumah", [
            "..#.." + ".###." + "#####" + E + E,
            "...#." + "...#." + E + E + E,
            E + E + E + "#...#" + "#...#",
            E + E + E + E + "..#..",
        ], [0, 2, 3]),
        // a boat: mast, sail, hull (the left sail and the waves are not in it)
        new Level("Boat", "Bot", [
            "..#.." + "..#.." + "..#.." + E + E,
            E + ".#..." + "##..." + E + E,
            E + "...#." + "...##" + E + E,
            E + E + E + "#####" + ".###.",
            E + E + E + E + "#.#.#",
        ], [0, 2, 3]),
        // a heart: the top, the middle, the tip
        new Level("Heart", "Hati", [
            "#...#" + E + E + E + E,
            ".#.#." + "#####" + E + E + E,
            E + E + "#####" + ".###." + E,
            E + E + E + E + "#...#",
            E + E + E + E + "..#..",
        ], [1, 2, 4]),
        // a robot face: the head, the eyes, the mouth (the mouth overlaps the head)
        new Level("Robot", "Robot", [
            "#####" + "#...#" + "#...#" + "#...#" + "#####",
            E + ".#.#." + E + E + E,
            E + E + ".#.#." + E + E,
            E + "..#.." + "..#.." + E + E,
            E + E + E + "#####" + E,
            E + E + ".###." + E + E,
        ], [0, 1, 4]),
        // a flower: petals, the middle, the stem, the leaves (not the grass, not the bee)
        new Level("Flower", "Bunga", [
            ".#.#." + "#...#" + ".#.#." + E + E,
            E + "..#.." + E + E + E,
            E + E + E + "..#.." + "..#..",
            E + E + E + ".#.#." + E,
            E + E + E + E + "#...#",
            E + ".###." + E + E + E,
        ], [0, 1, 2, 3]),
        // a castle: the towers, the flag, the left and right walls
        new Level("Castle", "Istana", [
            E + "#.#.#" + "#####" + E + E,
            "..#.." + "..#.." + E + E + E,
            E + E + E + "#####" + "#####",
            E + E + E + "##..." + "##...",
            "#...#" + E + E + E + E,
            E + E + E + "...##" + "...##",
        ], [0, 1, 3, 5]),
    ]

    /** parts on top of each other: chosen[i] says whether part i is used */
    export function mix(L: Level, chosen: boolean[]): string {
        let out = ""
        for (let p = 0; p < 25; p++) {
            let on = false
            for (let i = 0; i < L.parts.length; i++)
                if (chosen[i] && L.parts[i].charAt(p) == "#") on = true
            out = out + (on ? "#" : ".")
        }
        return out
    }

    export function goal(L: Level): string {
        const ch: boolean[] = []
        for (let i = 0; i < L.parts.length; i++) ch.push(L.answer.indexOf(i) >= 0)
        return mix(L, ch)
    }

    /** cells: 0 off in both, 1 right (in both), 2 extra (only in the mix), 3 missing (only in the goal) */
    export function compare(goalP: string, mixP: string, p: number): number {
        const g = goalP.charAt(p) == "#"
        const m = mixP.charAt(p) == "#"
        if (g && m) return 1
        if (m) return 2
        if (g) return 3
        return 0
    }
}
