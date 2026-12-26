// ============================================================
//  Bug Hunt rules (pure logic, tested in Node).
//  DEBUGGING: the computer copied a pixel picture, but some
//  pixels came out wrong (the bugs). Compare the copy with the
//  goal, find every wrong pixel and fix it.
//  A picture is n x n characters, row after row:
//    .  background   # yellow (the 5x5 LED pictures)
//    r red  b blue  y yellow  g green  p pink  o orange
//    u purple  k grey  w white
//  The bugs are new every time a level starts.
// ============================================================

namespace bugs {
    export class Level {
        constructor(public name: string, public nameMs: string, public n: number,
            public pic: string, public nbugs: number, public subtle: boolean) { }
    }

    function mk(name: string, nameMs: string, rows: string[], nbugs: number, subtle: boolean): Level {
        let p = ""
        for (let i = 0; i < rows.length; i++) p = p + rows[i]
        return new Level(name, nameMs, rows.length, p, nbugs, subtle)
    }

    // subtle: a bug only changes the colour of a pixel inside the picture
    export const LEVELS: Level[] = [
        mk("Heart", "Hati", [".#.#.", "#####", "#####", ".###.", "..#.."], 1, false),
        mk("Smile", "Senyum", [".....", ".#.#.", ".....", "#...#", ".###."], 1, false),
        mk("House", "Rumah", ["..#..", ".###.", "#####", "#...#", "##.##"], 2, false),
        mk("Flower", "Bunga", ["...pp...", "..pyyp..", "...pp...", "....g...", ".gg.g...", "..ggg...", "....g...", "..oooo.."], 2, false),
        mk("Fish", "Ikan", ["......w.", "...ooo..", "o.ooooo.", "oooooowo", "o.ooooo.", "...ooo..", "........", "........"], 2, false),
        mk("Mushroom", "Cendawan", ["..rrrr..", ".rrwrrr.", "rwrrrwrr", "rrrrrrrr", "...ww...", "..wwww..", "..wwww..", "gggggggg"], 3, false),
        mk("Rocket", "Roket", ["...ww...", "..wwww..", "..wbbw..", "..wbbw..", "..wwww..", ".rwwwwr.", ".r.oo.r.", "...yy..."], 3, false),
        mk("Cat", "Kucing", [".o....o.", ".oo..oo.", ".oooooo.", ".ogoogo.", ".oooooo.", ".ooppoo.", "..oooo..", "........"], 3, true),
        mk("Robot", "Robot", ["....r...", "..kkkk..", ".kbkkbk.", ".kkkkkk.", ".kyyyyk.", "..kkkk..", ".kkkkkk.", ".k.kk.k."], 4, false),
        mk("Apple tree", "Pokok epal", ["..gggg..", ".gggrgg.", "ggrggggg", ".ggggrg.", "..gggg..", "...oo...", "...oo...", ".gggggg."], 4, true),
        mk("Ice cream", "Aiskrim", ["....r...", "..pppp..", ".pppppp.", ".oooooo.", "..oyyo..", "..oooo..", "...oo...", "........"], 5, false),
        mk("Castle", "Istana", ["k.k..k.k", "kkk..kkk", "kkkkkkkk", "kkbkkbkk", "kkkkkkkk", "kkkookkk", "kkkookkk", "gggggggg"], 5, true),
    ]

    /** the different characters in a picture, background first */
    export function inks(L: Level): string {
        let out = "."
        for (let i = 0; i < L.pic.length; i++) {
            const ch = L.pic.charAt(i)
            if (out.indexOf(ch) < 0) out = out + ch
        }
        return out
    }

    /** a copy of the picture with nbugs wrong pixels; bugAt lists where they are */
    export class Copy {
        pic: string
        bugAt: number[]
        constructor() { this.pic = ""; this.bugAt = [] }
    }

    export function make(L: Level): Copy {
        const cp = new Copy()
        const ink = inks(L)
        const size = L.n * L.n
        let pic = L.pic
        while (cp.bugAt.length < L.nbugs) {
            const p = Math.randomRange(0, size - 1)
            if (cp.bugAt.indexOf(p) >= 0) continue
            const was = L.pic.charAt(p)
            let now = ""
            if (L.subtle) {
                // another colour of the picture, never the background
                if (was == "." || ink.length < 3) continue
                while (now == "" || now == was) now = ink.charAt(Math.randomRange(1, ink.length - 1))
            } else {
                // background becomes a colour, a colour becomes background (or the other colour)
                if (was == ".") now = ink.charAt(Math.randomRange(1, ink.length - 1))
                else now = "."
            }
            // keep a bug next to another bug from making a bigger shape that looks right: no two bugs side by side
            let near = false
            for (let k = 0; k < cp.bugAt.length; k++) {
                const q = cp.bugAt[k]
                if (Math.abs(q % L.n - p % L.n) + Math.abs(Math.idiv(q, L.n) - Math.idiv(p, L.n)) <= 1) near = true
            }
            if (near) continue
            cp.bugAt.push(p)
            pic = pic.substr(0, p) + now + pic.substr(p + 1)
        }
        cp.pic = pic
        return cp
    }

    /** fix pixel p of the copy: put the goal's pixel back */
    export function fix(L: Level, copy: string, p: number): string {
        return copy.substr(0, p) + L.pic.charAt(p) + copy.substr(p + 1)
    }

    /** stars from taps on pixels that were already right */
    export function starsFor(mistakes: number): number {
        if (mistakes == 0) return 3
        if (mistakes <= 2) return 2
        return 1
    }
}
