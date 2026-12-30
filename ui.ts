// ============================================================
//  Drawing helpers shared by every screen: text, panels, stars,
//  the header and controls hints, a tiny 3x5 font (copyright
//  line, labels), arrows and 5x5 grids.
//  The real ARCADE:BIT screen shows 160x120 (measured), like the
//  simulator, so nothing is drawn at y 120 or below.
// ============================================================

namespace ui {
    export const F = image.font8              // 6 px wide, 8 px tall
    export const BIG = image.scaledFont(image.font8, 2)
    export const CHARS = 25                   // characters per text line inside a panel

    export function blinkOn(): boolean {
        return Math.idiv(game.runtime(), 400) % 2 == 0
    }

    // ---------- text ----------
    export function print(c: Image, s: string, x: number, y: number, col: number) {
        c.print(s, x, y, col, F)
    }

    export function center(c: Image, s: string, y: number, col: number) {
        c.print(s, 80 - s.length * 3, y, col, F)
    }

    /** text centred on cx */
    export function centerAt(c: Image, s: string, cx: number, y: number, col: number) {
        c.print(s, cx - s.length * 3, y, col, F)
    }

    export function centerBig(c: Image, s: string, y: number, col: number) {
        c.print(s, 80 - s.length * 6, y, col, BIG)
    }

    /** word-wrapped paragraph; returns the y below it */
    export function para(c: Image, s: string, x: number, y: number, chars: number, col: number, lineH: number): number {
        const lines = txt.wrap(s, chars)
        for (let i = 0; i < lines.length; i++) {
            c.print(lines[i], x, y, col, F)
            y += lineH
        }
        return y
    }

    /** centred word-wrapped paragraph */
    export function paraCenter(c: Image, s: string, y: number, chars: number, col: number, lineH: number): number {
        const lines = txt.wrap(s, chars)
        for (let i = 0; i < lines.length; i++) {
            center(c, lines[i], y, col)
            y += lineH
        }
        return y
    }

    // ---------- shapes ----------
    export function panel(c: Image, x: number, y: number, w: number, h: number, fill: number) {
        c.fillRect(x + 1, y, w - 2, h, fill)
        c.fillRect(x, y + 1, w, h - 2, fill)
    }

    export function frame(c: Image, x: number, y: number, w: number, h: number, col: number) {
        c.drawLine(x + 1, y, x + w - 2, y, col)
        c.drawLine(x + 1, y + h - 1, x + w - 2, y + h - 1, col)
        c.drawLine(x, y + 1, x, y + h - 2, col)
        c.drawLine(x + w - 1, y + 1, x + w - 1, y + h - 2, col)
    }

    export function header(c: Image, title: string, right: string, col: number) {
        c.fillRect(0, 0, 160, 12, col)
        c.print(title, 3, 2, art.WHITE, F)
        if (right.length > 0) c.print(right, 157 - right.length * 6, 2, art.WHITE, F)
    }

    /** the visible screen is 160x120: rows 120-127 of the canvas are never seen */
    export const SCREEN_H = 120
    /** the controls hint line near the bottom (tiny font, rows 113-117) */
    export const HINT_Y = 113

    /** a controls hint: tiny, light, centred */
    export function hint(c: Image, s: string, y: number) {
        tinyCenter(c, s, y, art.LIGHT)
    }

    /** top of the controls strip */
    export const STRIP_Y = 107

    /** the controls hint as a strip over the bottom rows (107-119), for screens that are full;
     *  app.ts shows it after a few seconds without a key and hides it on the next key */
    export function hintStrip(c: Image, s: string) {
        c.fillRect(0, STRIP_Y, 160, SCREEN_H - STRIP_Y, art.BLACK)
        c.fillRect(0, STRIP_Y, 160, 1, art.GREY)
        hint(c, s, STRIP_Y + 4)
    }

    export function stars(c: Image, x: number, y: number, n: number) {
        for (let i = 0; i < 3; i++)
            c.drawTransparentImage(i < n ? art.STAR : art.STAR_OFF, x + i * 9, y)
    }

    export function bigStars(c: Image, y: number, n: number) {
        for (let i = 0; i < 3; i++) {
            const im = (i < n ? art.STAR : art.STAR_OFF).doubled().doubled()
            c.drawTransparentImage(im, 80 - 46 + i * 32, y)
        }
    }

    // ---------- tiny 3x5 font (upper case, digits, a few signs) ----------
    const TINY_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.:-/+()!?,"
    const TINY = [
        0x2BED, 0x6BAE, 0x3923, 0x6B6E, 0x79A7, 0x79A4, 0x396B, 0x5BED, 0x7497, 0x126A,
        0x5BAD, 0x4927, 0x5FED, 0x6B6D, 0x2B6A, 0x6BA4, 0x2B73, 0x6BAD, 0x388E, 0x7492,
        0x5B6F, 0x5B6A, 0x5BFD, 0x5AAD, 0x5A92, 0x72A7, 0x7B6F, 0x2C97, 0x62A7, 0x628E,
        0x5BC9, 0x798E, 0x39EF, 0x7292, 0x7BEF, 0x7BCE, 0x0002, 0x0410, 0x01C0, 0x12A4,
        0x05D0, 0x2922, 0x224A, 0x2482, 0x6282, 0x0014
    ]

    export function tinyWidth(s: string): number {
        let w = 0
        for (let i = 0; i < s.length; i++) w += s.charCodeAt(i) == 169 ? 8 : 4
        return w
    }

    export function tiny(c: Image, s: string, x: number, y: number, col: number) {
        for (let i = 0; i < s.length; i++) {
            const code = s.charCodeAt(i)
            if (code == 169) {
                // copyright sign: a ring with a small C inside
                c.drawCircle(x + 3, y + 2, 3, col)
                c.setPixel(x + 3, y + 1, col)
                c.setPixel(x + 4, y + 1, col)
                c.setPixel(x + 2, y + 2, col)
                c.setPixel(x + 3, y + 3, col)
                c.setPixel(x + 4, y + 3, col)
                x += 8
                continue
            }
            let ch = s.charAt(i)
            if (code >= 97 && code <= 122) ch = String.fromCharCode(code - 32)
            const g = TINY_CHARS.indexOf(ch)
            if (g >= 0) {
                const bits = TINY[g]
                for (let r = 0; r < 5; r++)
                    for (let k = 0; k < 3; k++)
                        if ((bits >> (14 - r * 3 - k)) & 1) c.setPixel(x + k, y + r, col)
            }
            x += 4
        }
    }

    export function tinyCenter(c: Image, s: string, y: number, col: number) {
        tiny(c, s, 80 - Math.idiv(tinyWidth(s), 2), y, col)
    }

    export function tinyCenterAt(c: Image, s: string, cx: number, y: number, col: number) {
        tiny(c, s, cx - Math.idiv(tinyWidth(s), 2), y, col)
    }

    // ---------- grids and arrows ----------
    /** a 5x5 picture: cells `size` px big, `step` px apart */
    export function ledGrid(c: Image, x: number, y: number, p: string, size: number, step: number, on: number, off: number) {
        for (let r = 0; r < 5; r++)
            for (let k = 0; k < 5; k++)
                c.fillRect(x + k * step, y + r * step, size, size, p.charAt(r * 5 + k) == "#" ? on : off)
    }

    /** a fat arrow centred on cx, cy. dir: 0 up, 1 right, 2 down, 3 left. s = half its length */
    export function arrow(c: Image, cx: number, cy: number, dir: number, s: number, col: number) {
        const head = Math.idiv(s * 2, 3)
        for (let i = 0; i <= head; i++) cross(c, cx, cy, dir, s - i, -i, i, col)
        const w = Math.max(1, Math.idiv(s, 4))
        for (let d = -s; d <= s - head; d++) cross(c, cx, cy, dir, d, -w, w, col)
    }

    // a line across the arrow, d px from the centre along dir, from a to b sideways
    function cross(c: Image, cx: number, cy: number, dir: number, d: number, a: number, b: number, col: number) {
        if (dir == 0) c.drawLine(cx + a, cy - d, cx + b, cy - d, col)
        else if (dir == 2) c.drawLine(cx + a, cy + d, cx + b, cy + d, col)
        else if (dir == 1) c.drawLine(cx + d, cy + a, cx + d, cy + b, col)
        else c.drawLine(cx - d, cy + a, cx - d, cy + b, col)
    }

    /** a filled triangle-ish diamond: centre cx, cy, half size r */
    export function diamond(c: Image, cx: number, cy: number, r: number, col: number) {
        for (let d = -r; d <= r; d++) {
            const w = r - Math.abs(d)
            c.drawLine(cx - w, cy + d, cx + w, cy + d, col)
        }
    }

    /** a triangle pointing up: centre cx, cy, half size r */
    export function triangle(c: Image, cx: number, cy: number, r: number, col: number) {
        for (let d = 0; d <= 2 * r; d++) {
            const w = Math.idiv(d, 2)
            c.drawLine(cx - w, cy - r + d, cx + w, cy - r + d, col)
        }
    }
}
