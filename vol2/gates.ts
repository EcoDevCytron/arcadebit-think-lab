// ============================================================
//  Lamp Logic rules (pure logic, tested in Node).
//  LOGIC: switches (1 = on, 0 = off) feed AND, OR and NOT
//  gates; set the switches so every lamp shows what it must
//  (ON or OFF).
//  Nodes are numbered: switches first (0..n-1), then the gates
//  in order; a gate may only use nodes before it.
//  Each gate: type, input a, input b (unused for NOT), x, y.
//  Each lamp: the node it shows, and 1 (must be ON) or 0 (OFF).
//  The tests check every level can be solved, isn't solved at
//  the start, and that every wire and label stays on screen.
// ============================================================

namespace gates {
    export const AND = 0
    export const OR = 1
    export const NOT = 2

    // layout (pixels)
    export const GW = 26          // gate box width
    export const GH = 14          // gate box height
    export const SW_X = 4         // switch box x
    export const SW_W = 18        // switch box width (its wire starts at SW_X + SW_W)
    export const SW_H = 12
    export const LAMP_X = 150     // lamp centre x
    export const LAMP_R = 5

    export class Level {
        constructor(public n: number, public start: number[], public sy: number[],
            public gates: number[], public lamps: number[]) { }
    }

    export const LEVELS: Level[] = [
        // 1. AND: both switches on
        new Level(2, [0, 0], [30, 62],
            [AND, 0, 1, 34, 40],
            [2, 1]),
        // 2. OR then AND
        new Level(3, [0, 0, 0], [22, 48, 74],
            [OR, 0, 1, 34, 30,
                AND, 3, 2, 70, 50],
            [4, 1]),
        // 3. NOT
        new Level(2, [1, 0], [30, 62],
            [NOT, 0, 0, 34, 29,
                AND, 2, 1, 70, 44],
            [3, 1]),
        // 4. two lamps: AND must be OFF, OR must be ON
        new Level(2, [1, 1], [40, 56],
            [AND, 0, 1, 34, 24,
                OR, 0, 1, 34, 66],
            [2, 0, 3, 1]),
        // 5. NOT, AND, OR with three switches, two lamps ON
        new Level(3, [0, 1, 0], [18, 48, 78],
            [NOT, 1, 1, 34, 47,
                AND, 0, 3, 70, 22,
                OR, 1, 2, 34, 74],
            [4, 1, 5, 1]),
        // 6. three layers: exactly one of A and B, and C off
        new Level(3, [1, 1, 1], [14, 44, 74],
            [OR, 0, 1, 34, 16,
                AND, 0, 1, 34, 44,
                NOT, 4, 4, 70, 44,
                AND, 3, 5, 106, 24,
                OR, 4, 2, 70, 74],
            [6, 1, 7, 0]),
        // 7. four switches, two lamps ON
        new Level(4, [1, 0, 1, 0], [15, 39, 63, 87],
            [NOT, 0, 0, 34, 14,
                OR, 0, 1, 34, 37,
                NOT, 2, 2, 34, 62,
                AND, 5, 6, 70, 41,
                AND, 4, 3, 70, 79],
            [7, 1, 8, 1]),
        // 8. four switches, three lamps
        new Level(4, [0, 0, 0, 1], [22, 46, 70, 94],
            [AND, 0, 1, 34, 20,
                OR, 0, 1, 34, 42,
                OR, 0, 2, 34, 64,
                NOT, 3, 3, 34, 93,
                AND, 6, 7, 70, 78],
            [4, 0, 5, 1, 8, 1]),
    ]

    export function ngates(L: Level): number { return Math.idiv(L.gates.length, 5) }
    export function nlamps(L: Level): number { return Math.idiv(L.lamps.length, 2) }

    /** the value of every node for these switch settings */
    export function evaluate(L: Level, sw: number[]): number[] {
        const v: number[] = []
        for (let i = 0; i < L.n; i++) v.push(sw[i])
        for (let g = 0; g < ngates(L); g++) {
            const t = L.gates[g * 5]
            const a = v[L.gates[g * 5 + 1]]
            const b = v[L.gates[g * 5 + 2]]
            if (t == AND) v.push(a & b)
            else if (t == OR) v.push(a | b)
            else v.push(1 - a)
        }
        return v
    }

    export function solved(L: Level, sw: number[]): boolean {
        const v = evaluate(L, sw)
        for (let k = 0; k < nlamps(L); k++)
            if (v[L.lamps[k * 2]] != L.lamps[k * 2 + 1]) return false
        return true
    }

    /** fewest switch flips from the start to a solution (by trying them all) */
    export function minFlips(L: Level): number {
        let best = 99
        for (let m = 0; m < (1 << L.n); m++) {
            const sw: number[] = []
            let flips = 0
            for (let i = 0; i < L.n; i++) {
                const b = (m >> i) & 1
                sw.push(b)
                if (b != L.start[i]) flips++
            }
            if (solved(L, sw) && flips < best) best = flips
        }
        return best
    }

    // ---------- where things are drawn ----------
    /** x, y of the output of node i */
    export function outPort(L: Level, i: number): number[] {
        if (i < L.n) return [SW_X + SW_W, L.sy[i] + 6]
        const g = i - L.n
        return [L.gates[g * 5 + 3] + GW, L.gates[g * 5 + 4] + 7]
    }

    /** x, y of input k (0 or 1) of gate g */
    export function inPort(L: Level, g: number, k: number): number[] {
        const y = L.gates[g * 5 + 4]
        if (L.gates[g * 5] == NOT) return [L.gates[g * 5 + 3], y + 7]
        return [L.gates[g * 5 + 3], y + (k == 0 ? 4 : 10)]
    }

    /** x of the up-and-down part of a wire leaving node i */
    export function bendX(L: Level, i: number): number {
        if (i < L.n) return SW_X + SW_W + 1 + i * 3      // 23, 26, 29, 32: clear of the gates at x 34
        const g = i - L.n
        return L.gates[g * 5 + 3] + GW + 2 + (g % 4) * 2
    }

    /** a wire: from node `src` to the point x2, y2. Returns the 3 segments as x1,y1,x2,y2 * 3 */
    export function wire(L: Level, src: number, x2: number, y2: number): number[] {
        const p = outPort(L, src)
        const bx = bendX(L, src)
        return [p[0], p[1], bx, p[1], bx, p[1], bx, y2, bx, y2, x2, y2]
    }
}
