// ============================================================
//  Bug Hunt screen. Rules in bugs.ts.
//  The goal picture (left) and the buggy copy (right). The
//  D-pad moves the cursor on the copy, A fixes the pixel under
//  it. Stars from taps on pixels that were already right.
//  5x5 pictures are also shown on the 5x5 LEDs.
// ============================================================

namespace bh {
    export const TOP = 16

    /** screen colour of a picture character */
    export function colour(ch: string): number {
        if (ch == "#") return art.YELLOW
        if (ch == "r") return art.RED
        if (ch == "b") return art.BLUE
        if (ch == "y") return art.YELLOW
        if (ch == "g") return art.GREEN
        if (ch == "p") return art.PINK
        if (ch == "o") return art.ORANGE
        if (ch == "u") return art.PURPLE
        if (ch == "k") return art.LIGHT
        if (ch == "w") return art.WHITE
        return art.DBLUE
    }

    /** a small bug, 7x5 */
    export function bugIcon(c: Image, x: number, y: number, col: number) {
        c.fillRect(x + 1, y + 1, 5, 4, col)
        c.fillRect(x + 2, y, 3, 1, col)
        c.setPixel(x, y + 2, col)
        c.setPixel(x + 6, y + 2, col)
        c.setPixel(x, y + 4, col)
        c.setPixel(x + 6, y + 4, col)
        c.setPixel(x + 3, y + 2, art.BLACK)
    }
}

class BugGame extends Puzzle {
    L: bugs.Level
    copy: string
    bugAt: number[]
    fixed: boolean[]
    cur: number
    mistakes: number
    winAt: number

    constructor(level: number) {
        super()
        this.L = bugs.LEVELS[level]
        const cp = bugs.make(this.L)
        this.copy = cp.pic
        this.bugAt = cp.bugAt
        this.fixed = []
        for (let i = 0; i < this.bugAt.length; i++) this.fixed.push(false)
        const n = this.L.n
        this.cur = Math.idiv(n, 2) * n + Math.idiv(n, 2)
        this.mistakes = 0
        this.winAt = 0
        this.showLeds()
    }

    showLeds() {
        this.led = this.L.n == 5 ? this.copy : art.LED_THINK
    }

    left(): number {
        let k = 0
        for (let i = 0; i < this.fixed.length; i++) if (!this.fixed[i]) k++
        return k
    }

    key(b: number) {
        if (this.done || this.winAt > 0) return
        const n = this.L.n
        const x = this.cur % n
        const y = Math.idiv(this.cur, n)
        if (b == pz.BTN_LEFT) { this.cur = y * n + (x + n - 1) % n; sfx.move() }
        else if (b == pz.BTN_RIGHT) { this.cur = y * n + (x + 1) % n; sfx.move() }
        else if (b == pz.BTN_UP) { this.cur = ((y + n - 1) % n) * n + x; sfx.move() }
        else if (b == pz.BTN_DOWN) { this.cur = ((y + 1) % n) * n + x; sfx.move() }
        else if (b == pz.BTN_A) {
            const k = this.bugAt.indexOf(this.cur)
            if (k >= 0 && this.fixed[k]) {
                this.say(txt.T("Already fixed.", "Sudah dibetulkan."), art.SKY)
                sfx.tick()
            } else if (k >= 0) {
                this.fixed[k] = true
                this.copy = bugs.fix(this.L, this.copy, this.cur)
                this.showLeds()
                if (this.left() == 0) {
                    this.stars = bugs.starsFor(this.mistakes)
                    this.say(txt.T("All bugs fixed!", "Semua pepijat dibetulkan!"), art.GREEN)
                    this.led = art.LED_SMILE
                    this.winAt = game.runtime() + 400
                    sfx.win()
                } else {
                    this.say(txt.T("Bug fixed!", "Pepijat dibetulkan!"), art.GREEN)
                    leds.flash(art.LED_TICK, 400)
                    sfx.good()
                }
            } else {
                this.mistakes++
                this.say(txt.T("That pixel was right!", "Piksel itu sudah betul!"), art.RED)
                leds.flash(art.LED_CROSS, 400)
                sfx.bad()
            }
        }
        this.dirty = true
    }

    update(now: number) {
        if (this.winAt > 0 && now >= this.winAt) this.done = true
    }

    help(): string {
        return txt.T("D-PAD:MOVE  A:FIX", "D-PAD:GERAK  A:BETULKAN")
    }

    draw(c: Image) {
        const L = this.L
        const n = L.n
        const C = n == 5 ? 10 : 8
        const size = n * C
        const gx = 40 - Math.idiv(size, 2)
        const cx = 120 - Math.idiv(size, 2)
        const y0 = bh.TOP
        ui.panel(c, gx - 3, y0 - 3, size + 5, size + 5, art.PANEL)
        ui.panel(c, cx - 3, y0 - 3, size + 5, size + 5, art.PANEL)
        for (let p = 0; p < n * n; p++) {
            const x = (p % n) * C
            const y = y0 + Math.idiv(p, n) * C
            c.fillRect(gx + x, y, C - 1, C - 1, bh.colour(L.pic.charAt(p)))
            c.fillRect(cx + x, y, C - 1, C - 1, bh.colour(this.copy.charAt(p)))
        }
        // fixed bugs keep a green frame
        for (let k = 0; k < this.bugAt.length; k++)
            if (this.fixed[k]) {
                const p = this.bugAt[k]
                ui.frame(c, cx + (p % n) * C - 1, y0 + Math.idiv(p, n) * C - 1, C + 1, C + 1, art.GREEN)
            }
        // the cursor
        if (this.winAt == 0 && !this.done) {
            const px = cx + (this.cur % n) * C - 1
            const py = y0 + Math.idiv(this.cur, n) * C - 1
            c.drawRect(px, py, C + 1, C + 1, ui.blinkOn() ? art.WHITE : art.BLACK)
        }
        const ly = y0 + size + 3
        ui.tinyCenterAt(c, txt.T("GOAL", "SASARAN"), 40, ly, art.YELLOW)
        ui.tinyCenterAt(c, txt.T("COPY WITH BUGS", "SALINAN BERPEPIJAT"), 120, ly, art.SKY)
        ui.arrow(c, 80, y0 + Math.idiv(size, 2), 1, 4, art.GREY)
        // bugs left: red = still there, green = fixed
        const nb = this.bugAt.length
        const label = txt.T("Bugs", "Pepijat")
        const w = label.length * 6 + 4 + nb * 9
        const bx = 80 - Math.idiv(w, 2)
        ui.print(c, label, bx, 92, art.WHITE)
        for (let k = 0; k < nb; k++) bh.bugIcon(c, bx + label.length * 6 + 4 + k * 9, 94, k < nb - this.left() ? art.GREEN : art.RED)
        this.drawMsg(c, 106)
    }
}
