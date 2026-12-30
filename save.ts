// ============================================================
//  Saves: 3 player slots (like BIT:QUEST). Each slot has a robot
//  colour and 0-3 stars for each level of each puzzle game,
//  packed 2 bits per level (12 levels = 24 bits, one number per
//  game). Also the language, the volume and the brightness,
//  which belong to the console, not to a player.
//  Keys: "tl<slot>c" (robot colour; it also marks the slot used),
//        "tl<slot>t0" .. "tl<slot>t3" (stars), "tl_lang",
//        "tl_vol" (0-10), "tl_bri" (1-10).
//  Version 0.2 had one player in "tl_t0".."tl_t3": load() moves
//  those stars into Player 1, so nobody loses them. (Version 0.1
//  used "tl_s0".."tl_s3" for other levels; those are not read.)
//  About 20 small entries in all, far below the settings limit.
//  The pure parts (pack, unpack, unlock rules) are tested in Node.
// ============================================================

namespace save {
    export const NGAMES = 4
    export const NLEVELS = 12          // levels per game
    export const NSLOTS = 3            // players

    const OLD = "tl_t"                 // version 0.2, one player

    /** the player playing now */
    export let slot = 0
    /** stars[game][level] of the player playing now */
    export let stars: number[][] = []

    /** volume 0-10 and screen brightness 1-10 (the white button) */
    export let volume = 5
    export let bright = 10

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

    /** every level of this game has at least one star */
    export function finished(st: number[]): boolean {
        for (let i = 0; i < st.length; i++) if (st[i] == 0) return false
        return true
    }

    // ---------- settings ----------
    function key(s: number, k: string): string {
        return "tl" + s + k
    }

    export function used(s: number): boolean {
        return settings.exists(key(s, "c"))
    }

    export function colour(s: number): number {
        return used(s) ? settings.readNumber(key(s, "c")) : 0
    }

    export function loadStars(s: number): number[][] {
        const all: number[][] = []
        for (let g = 0; g < NGAMES; g++) {
            const k = key(s, "t" + g)
            all.push(unpack(settings.exists(k) ? settings.readNumber(k) : 0))
        }
        return all
    }

    /** all the stars of one player */
    export function slotTotal(s: number): number {
        const all = loadStars(s)
        let t = 0
        for (let g = 0; g < NGAMES; g++) t += total(all[g])
        return t
    }

    export function open(s: number) {
        slot = s
        stars = loadStars(s)
    }

    export function create(s: number, colourIndex: number) {
        settings.writeNumber(key(s, "c"), colourIndex)
        for (let g = 0; g < NGAMES; g++) settings.writeNumber(key(s, "t" + g), 0)
        open(s)
    }

    export function erase(s: number) {
        settings.remove(key(s, "c"))
        for (let g = 0; g < NGAMES; g++) settings.remove(key(s, "t" + g))
    }

    /** version 0.2 saved one player's stars: they become Player 1 (or the first free slot) */
    function migrate() {
        let any = false
        for (let g = 0; g < NGAMES; g++) if (settings.exists(OLD + g)) any = true
        if (!any) return
        let s = 0
        while (s < NSLOTS && used(s)) s++
        if (s < NSLOTS) {
            settings.writeNumber(key(s, "c"), 0)
            for (let g = 0; g < NGAMES; g++)
                settings.writeNumber(key(s, "t" + g), settings.exists(OLD + g) ? settings.readNumber(OLD + g) : 0)
        }
        for (let g = 0; g < NGAMES; g++) settings.remove(OLD + g)
    }

    export function load() {
        migrate()
        stars = loadStars(slot)
        if (settings.exists("tl_lang")) txt.lang = settings.readNumber("tl_lang")
        if (settings.exists("tl_vol")) volume = Math.clamp(0, 10, settings.readNumber("tl_vol"))
        if (settings.exists("tl_bri")) bright = Math.clamp(1, 10, settings.readNumber("tl_bri"))
        // with nothing saved, keep the console's own volume and full brightness
        if (settings.exists("tl_vol")) music.setVolume(volume * 25)
        else volume = Math.clamp(0, 10, Math.round(music.volume() / 25))
        screen.setBrightness(bright * 10)
    }

    /** record a result; returns true when it beats the saved stars */
    export function record(g: number, L: number, n: number): boolean {
        if (n <= stars[g][L]) return false
        stars[g][L] = n
        settings.writeNumber(key(slot, "t" + g), pack(stars[g]))
        return true
    }

    export function saveLang() {
        settings.writeNumber("tl_lang", txt.lang)
    }

    /** change the volume now; saveOptions() keeps it when the panel closes */
    export function setVolume(v: number) {
        volume = Math.clamp(0, 10, v)
        music.setVolume(volume * 25)
    }

    export function setBright(v: number) {
        bright = Math.clamp(1, 10, v)
        screen.setBrightness(bright * 10)
    }

    /** write the volume and brightness, only when they changed (fewer flash writes) */
    export function saveOptions() {
        if (!settings.exists("tl_vol") || settings.readNumber("tl_vol") != volume) settings.writeNumber("tl_vol", volume)
        if (!settings.exists("tl_bri") || settings.readNumber("tl_bri") != bright) settings.writeNumber("tl_bri", bright)
    }

    /** all the stars of all the games */
    export function grandTotal(): number {
        let t = 0
        for (let g = 0; g < NGAMES; g++) t += total(stars[g])
        return t
    }

    /** every level of every game has a star */
    export function allFinished(): boolean {
        for (let g = 0; g < NGAMES; g++) if (!finished(stars[g])) return false
        return true
    }
}
