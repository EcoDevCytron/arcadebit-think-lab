// ============================================================
//  What Comes Next? rules (pure logic, tested in Node).
//  PATTERN RECOGNITION: a row of 6 tiles follows a rule, one
//  tile is hidden; pick it from 3 choices.
//  Mostly colours, shapes, arrows and pixels; only 2 levels use
//  counting (dots, then small numbers).
//  A tile is one number: kind * 10000 + a * 100 + b
//    K_SHAPE: a = shape (0-4), b = colour (0-5)
//    K_NUM:   a = the number (0-99)
//    K_ARROW: a = direction (0 up, 1 right, 2 down, 3 left), b = colour
//    K_DOTS:  a = how many dots (1-9), b = colour
//    K_PIX:   a = where the lit pixel is on a 3x3 ring (0-7,
//             clockwise from the top left corner), b = colour
// ============================================================
namespace pattern {
    export const K_SHAPE = 1
    export const K_NUM = 2
    export const K_ARROW = 3
    export const K_DOTS = 4
    export const K_PIX = 5

    export const NSHAPES = 5      // circle, square, triangle, diamond, cross
    export const NCOLS = 6        // index into COLOURS (drawing)
    export const LEN = 6          // tiles in a row
    export const QUESTIONS = 5    // questions in a level
    export const LEVELS = 12
    export const RING = 8         // pixel places on the K_PIX ring

    export function tile(kind: number, a: number, b: number): number { return kind * 10000 + a * 100 + b }
    export function kindOf(t: number): number { return Math.idiv(t, 10000) }
    export function aOf(t: number): number { return Math.idiv(t, 100) % 100 }
    export function bOf(t: number): number { return t % 100 }

    export class Q {
        seq: number[]
        hole: number
        choices: number[]
        answer: number       // index into choices
        constructor() {
            this.seq = []
            this.hole = LEN - 1
            this.choices = []
            this.answer = 0
        }
    }

    function rnd(a: number, b: number): number { return Math.randomRange(a, b) }

    /** two or three different values from 0..n-1 */
    function distinct(n: number, k: number): number[] {
        const out: number[] = []
        while (out.length < k) {
            const v = rnd(0, n - 1)
            if (out.indexOf(v) < 0) out.push(v)
        }
        return out
    }

    function cycle(unit: number[]): number[] {
        const s: number[] = []
        for (let i = 0; i < LEN; i++) s.push(unit[i % unit.length])
        return s
    }

    // ---------- the rules ----------
    // 0: colours take turns (AB)          1: shapes take turns (AB)
    // 2: shapes or colours in threes      3: AAB / ABB
    // 4: a pixel walks around the ring    5: an arrow turns a quarter
    // 6: dots grow by 1 (counting)        7: numbers go up by 1 or 2 (counting)
    // 8: two rules at once: shape AB and colour ABC
    // 9: bigger moves: an arrow or a pixel jumps 2 places
    // Only levels 7 and 9 count; the mixed levels leave numbers out.
    const POOLS = [[0], [1], [2], [3], [4], [5], [6], [0, 1, 2, 3, 4], [7], [8], [3, 4, 5, 8, 9], [1, 2, 3, 4, 5, 8, 9]]

    export function rows(rule: number): number[] {
        const out: number[] = []
        if (rule == 0) {
            const s = rnd(0, NSHAPES - 1)
            const c = distinct(NCOLS, 2)
            return cycle([tile(K_SHAPE, s, c[0]), tile(K_SHAPE, s, c[1])])
        }
        if (rule == 1) {
            const s = distinct(NSHAPES, 2)
            const c = rnd(0, NCOLS - 1)
            return cycle([tile(K_SHAPE, s[0], c), tile(K_SHAPE, s[1], c)])
        }
        if (rule == 2) {
            if (rnd(0, 1) == 0) {
                const s = distinct(NSHAPES, 3)
                const c = rnd(0, NCOLS - 1)
                return cycle([tile(K_SHAPE, s[0], c), tile(K_SHAPE, s[1], c), tile(K_SHAPE, s[2], c)])
            }
            const c = distinct(NCOLS, 3)
            const s = rnd(0, NSHAPES - 1)
            return cycle([tile(K_SHAPE, s, c[0]), tile(K_SHAPE, s, c[1]), tile(K_SHAPE, s, c[2])])
        }
        if (rule == 3) {
            const s = distinct(NSHAPES, 2)
            const c = distinct(NCOLS, 2)
            const A = tile(K_SHAPE, s[0], c[0])
            const B = tile(K_SHAPE, s[1], c[1])
            return rnd(0, 1) == 0 ? cycle([A, A, B]) : cycle([A, B, B])
        }
        if (rule == 4 || (rule == 9 && rnd(0, 1) == 0)) {
            // clockwise or anticlockwise; 2 places at a time in rule 9
            const step = (rnd(0, 1) == 0 ? 1 : RING - 1) * (rule == 9 ? 2 : 1)
            const p = rnd(0, RING - 1)
            const c = rnd(0, NCOLS - 1)
            for (let i = 0; i < LEN; i++) out.push(tile(K_PIX, (p + i * step) % RING, c))
            return out
        }
        if (rule == 5 || rule == 9) {
            const step = rule == 9 ? 2 : [1, 3][rnd(0, 1)]      // turn right or left; turn around in rule 9
            const d = rnd(0, 3)
            const c = rnd(0, NCOLS - 1)
            for (let i = 0; i < LEN; i++) out.push(tile(K_ARROW, (d + i * step) % 4, c))
            return out
        }
        if (rule == 6) {
            const x = rnd(1, 3)
            const c = rnd(0, NCOLS - 1)
            for (let i = 0; i < LEN; i++) out.push(tile(K_DOTS, x + i, c))
            return out
        }
        if (rule == 7) {
            const k = rnd(1, 2)
            const x = rnd(1, 5)
            for (let i = 0; i < LEN; i++) out.push(tile(K_NUM, x + i * k, 0))
            return out
        }
        // rule 8
        const s = distinct(NSHAPES, 2)
        const c = distinct(NCOLS, 3)
        for (let i = 0; i < LEN; i++) out.push(tile(K_SHAPE, s[i % 2], c[i % 3]))
        return out
    }

    /** tiles that look like the answer but are wrong */
    function near(t: number): number[] {
        const k = kindOf(t)
        const a = aOf(t)
        const b = bOf(t)
        const out: number[] = []
        if (k == K_SHAPE) {
            for (let i = 1; i < NSHAPES; i++) out.push(tile(k, (a + i) % NSHAPES, b))
            for (let i = 1; i < NCOLS; i++) out.push(tile(k, a, (b + i) % NCOLS))
        } else if (k == K_ARROW) {
            for (let i = 1; i < 4; i++) out.push(tile(k, (a + i) % 4, b))
        } else if (k == K_PIX) {
            for (let i = 1; i < RING; i++) out.push(tile(k, (a + i) % RING, b))
        } else {
            const lo = 1
            const hi = k == K_DOTS ? 9 : 99
            const deltas = [1, -1, 2, -2, 3]
            for (let i = 0; i < deltas.length; i++) {
                const v = a + deltas[i]
                if (v >= lo && v <= hi) out.push(tile(k, v, b))
            }
        }
        return out
    }

    /** a new question for level L (0-11) */
    export function make(L: number): Q {
        const pool = POOLS[L]
        const q = new Q()
        q.seq = rows(pool[rnd(0, pool.length - 1)])
        q.hole = L == LEVELS - 1 ? rnd(1, LEN - 2) : LEN - 1
        const ans = q.seq[q.hole]
        // two wrong choices: prefer tiles seen in the row (tempting), then near misses
        const wrong: number[] = []
        const pick = near(ans)
        for (let i = 0; i < LEN; i++) {
            const t = q.seq[i]
            if (t != ans && wrong.indexOf(t) < 0 && pick.indexOf(t) >= 0 && wrong.length < 1) wrong.push(t)
        }
        while (wrong.length < 2) {
            const t = pick[rnd(0, pick.length - 1)]
            if (t != ans && wrong.indexOf(t) < 0) wrong.push(t)
        }
        q.answer = rnd(0, 2)
        let w = 0
        for (let i = 0; i < 3; i++) q.choices.push(i == q.answer ? ans : wrong[w++])
        return q
    }

    /** stars from mistakes made in a level */
    export function starsFor(mistakes: number): number {
        if (mistakes == 0) return 3
        if (mistakes <= 2) return 2
        return 1
    }
}
