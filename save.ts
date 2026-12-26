// ============================================================
//  Saves: 0-3 stars for each level of each puzzle game, packed
//  2 bits per level (12 levels = 24 bits, one number per game),
//  and the language.
//  Keys: "tl_lang", "tl_t0" .. "tl_t3". (Version 0.1 used
//  "tl_s0".."tl_s3" for 8 levels of different games; those
//  stars don't fit the new levels, so they are not read.)
//  The pure parts (pack, unpack, unlock rules) are tested in Node.
// ============================================================

namespace save {
    export const NGAMES = 4
    export const NLEVELS = 12          // levels per game

    const KEY = "tl_t"

    /** stars[game][level] */
    export let stars: number[][] = []

    // ---------- pure helpers ----------
    export function pack(st: number[]): number {
        let v = 0
        for (let i = 0; i < NLEVELS; i++) v = v | ((st[i] & 3) << (2 * i))
        return v
    }

    export function unpack(v: number): number[] {
        const st: number[] = []
        for (let i = 0; i < NLEVELS; i++) st.push((v >> (2 * i)) & 3)
        return st
    }

    /** a level can be played when it is the first, or the one before it has a star */
    export function unlocked(st: number[], L: number): boolean {
        return L == 0 || st[L - 1] > 0
    }

    export function total(st: number[]): number {
        let t = 0
        for (let i = 0; i < st.length; i++) t += st[i]
        return t
    }

    /** the first level without stars (or the last level when all are done) */
    export function nextLevel(st: number[]): number {
        for (let i = 0; i < st.length; i++) if (st[i] == 0) return i
        return st.length - 1
    }

    // ---------- settings ----------
    export function load() {
        stars = []
        for (let g = 0; g < NGAMES; g++) {
            const k = KEY + g
            stars.push(unpack(settings.exists(k) ? settings.readNumber(k) : 0))
        }
        if (settings.exists("tl_lang")) txt.lang = settings.readNumber("tl_lang")
    }

    /** record a result; returns true when it beats the saved stars */
    export function record(g: number, L: number, n: number): boolean {
        if (n <= stars[g][L]) return false
        stars[g][L] = n
        settings.writeNumber(KEY + g, pack(stars[g]))
        return true
    }

    export function saveLang() {
        settings.writeNumber("tl_lang", txt.lang)
    }

    /** all the stars of all the games */
    export function grandTotal(): number {
        let t = 0
        for (let g = 0; g < NGAMES; g++) t += total(stars[g])
        return t
    }
}
