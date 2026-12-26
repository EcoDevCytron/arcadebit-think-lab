// ============================================================
//  Robot Route rules (pure logic, tested in Node).
//  ALGORITHM: the player writes a row of commands, the robot
//  follows them in order. Levels 1-8 are plain steps and turns.
//  Levels 9-12 add REPEAT: the robot does the whole row again,
//  1 to 5 times (a loop).
//  Map: 8 x 5 cells, rows top to bottom.
//    .  floor     #  wall     C  chip to collect
//    S  start     G  flag     B  start and flag in the same cell
// ============================================================

namespace robot {
    export const W = 8
    export const H = 5
    export const MAX_REPEAT = 5

    // commands
    export const C_NONE = 0
    export const C_FWD = 1
    export const C_LEFT = 2
    export const C_RIGHT = 3

    // results of a run
    export const R_OK = 0
    export const R_WALL = 1        // bumped into a wall or the edge
    export const R_NOT_THERE = 2   // all chips, but not on the flag
    export const R_CHIPS = 3       // chips left behind
    export const R_EMPTY = 4       // no commands at all

    // directions: 0 up, 1 right, 2 down, 3 left
    export const DX = [0, 1, 0, -1]
    export const DY = [-1, 0, 1, 0]

    export class Level {
        constructor(public map: string, public dir: number, public slots: number,
            public loop: boolean, public par: number) { }
    }

    function mk(rows: string[], dir: number, slots: number, loop: boolean, par: number): Level {
        let m = ""
        for (let i = 0; i < rows.length; i++) m = m + rows[i]
        return new Level(m, dir, slots, loop, par)
    }

    /** par = fewest commands possible (the repeat number is free), checked by the Node tests */
    export const LEVELS: Level[] = [
        // 1-2: forward only
        mk(["........", "........", "S..G....", "........", "........"], 1, 5, false, 3),
        mk(["........", "........", "S.....G.", "........", "........"], 1, 8, false, 6),
        // 3-5: turns
        mk(["S.......", "........", "..G.....", "........", "........"], 1, 7, false, 5),
        mk(["........", "........", "..G.....", "........", "S......."], 1, 7, false, 5),
        mk(["........", "........", "....G...", "........", "S..#...."], 1, 10, false, 8),
        // 6-8: chips and walls
        mk(["........", "........", "S..C..G.", "........", "........"], 1, 8, false, 6),
        mk(["S..C....", "........", "........", "...G....", "........"], 1, 9, false, 7),
        mk(["........", "S.C.#...", "....#...", "..#.C.G.", "........"], 1, 13, false, 10),
        // 9-12: REPEAT
        mk(["........", "........", "S.....G.", "........", "........"], 1, 3, true, 2),
        mk(["........", "...G....", "...C....", ".C......", "S......."], 1, 5, true, 4),
        mk(["........", ".C.C....", "..#.....", ".B.C....", "........"], 0, 4, true, 3),
        mk(["........", "......G.", "....C..#", "..C..#..", "S..#...."], 1, 6, true, 5),
    ]

    export function cell(L: Level, x: number, y: number): string {
        if (x < 0 || y < 0 || x >= W || y >= H) return "#"
        return L.map.charAt(y * W + x)
    }

    export function find(L: Level, a: string, b: string): number {
        for (let i = 0; i < L.map.length; i++) {
            const ch = L.map.charAt(i)
            if (ch == a || ch == b) return i
        }
        return -1
    }

    /** chip cells, as y * W + x */
    export function chips(L: Level): number[] {
        const out: number[] = []
        for (let i = 0; i < L.map.length; i++) if (L.map.charAt(i) == "C") out.push(i)
        return out
    }

    /** what happened, one entry per command run (plus the start) */
    export class Trace {
        xs: number[]
        ys: number[]
        ds: number[]
        rounds: number[]     // which time through the row (0 = first), -1 the start
        slots: number[]
        got: number[]        // chip index picked up at this step, or -1
        bump: boolean[]      // this step hit a wall
        result: number
        constructor() {
            this.xs = []; this.ys = []; this.ds = []; this.rounds = []; this.slots = []
            this.got = []; this.bump = []; this.result = R_OK
        }
        add(x: number, y: number, d: number, round: number, slot: number, got: number, bump: boolean) {
            this.xs.push(x); this.ys.push(y); this.ds.push(d)
            this.rounds.push(round); this.slots.push(slot); this.got.push(got); this.bump.push(bump)
        }
        length(): number { return this.xs.length }
    }

    /** commands in use: every filled slot */
    export function used(prog: number[]): number {
        let n = 0
        for (let i = 0; i < prog.length; i++) if (prog[i] != C_NONE) n++
        return n
    }

    /** run the row `times` times */
    export function run(L: Level, prog: number[], times: number): Trace {
        const t = new Trace()
        const s = find(L, "S", "B")
        const ch = chips(L)
        // state: x, y, dir, chip mask
        const st = [s % W, Math.idiv(s, W), L.dir, 0]
        t.add(st[0], st[1], st[2], -1, -1, -1, false)
        if (used(prog) == 0) { t.result = R_EMPTY; return t }
        for (let r = 0; r < times; r++)
            for (let i = 0; i < prog.length; i++) {
                const c = prog[i]
                if (c == C_NONE) continue
                if (!doStep(L, ch, st, c, t, r, i)) { t.result = R_WALL; return t }
            }
        const g = find(L, "G", "B")
        const all = st[3] == (1 << ch.length) - 1
        if (!all) t.result = R_CHIPS
        else if (st[0] + st[1] * W != g) t.result = R_NOT_THERE
        else t.result = R_OK
        return t
    }

    // one command; false when the robot bumps
    function doStep(L: Level, ch: number[], st: number[], c: number, t: Trace, round: number, slot: number): boolean {
        if (c == C_LEFT) st[2] = (st[2] + 3) % 4
        else if (c == C_RIGHT) st[2] = (st[2] + 1) % 4
        else {
            const nx = st[0] + DX[st[2]]
            const ny = st[1] + DY[st[2]]
            if (cell(L, nx, ny) == "#") {
                t.add(st[0], st[1], st[2], round, slot, -1, true)
                return false
            }
            st[0] = nx
            st[1] = ny
            let got = -1
            for (let k = 0; k < ch.length; k++)
                if (ch[k] == ny * W + nx && (st[3] & (1 << k)) == 0) {
                    st[3] |= 1 << k
                    got = k
                }
            t.add(st[0], st[1], st[2], round, slot, got, false)
            return true
        }
        t.add(st[0], st[1], st[2], round, slot, -1, false)
        return true
    }
}
