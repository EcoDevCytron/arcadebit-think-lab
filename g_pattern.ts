// ============================================================
//  What Comes Next? screen. Rules in pattern.ts.
//  A row of 6 tiles with one gap, 3 choices below.
//  LEFT/RIGHT choose, A answers. 5 questions a level; stars
//  from the number of wrong answers.
// ============================================================

namespace pg {
    export const COLOURS = [art.RED, art.BLUE, art.YELLOW, art.GREEN, art.PINK, art.ORANGE]
    export const ROW_Y = 22
    export const TILE = 22
    export const CH_Y = 66
    export const CH_SIZE = 30
    /** the K_PIX ring, clockwise from the top left corner */
    export const RING_X = [0, 1, 2, 2, 2, 1, 0, 0]
    export const RING_Y = [0, 0, 0, 1, 2, 2, 2, 1]

    /** draw tile t in a box of `size` px at x, y */
    export function drawTile(c: Image, t: number, x: number, y: number, size: number) {
        ui.panel(c, x, y, size, size, art.PANEL)
        const k = pattern.kindOf(t)
        const a = pattern.aOf(t)
        const b = pattern.bOf(t)
        const cx = x + Math.idiv(size, 2)
        const cy = y + Math.idiv(size, 2)
        const r = Math.idiv(size, 3)
        if (k == pattern.K_SHAPE) {
            const col = COLOURS[b]
            if (a == 0) c.fillCircle(cx, cy, r, col)
            else if (a == 1) c.fillRect(cx - r + 1, cy - r + 1, 2 * r - 1, 2 * r - 1, col)
            else if (a == 2) ui.triangle(c, cx, cy, r, col)
            else if (a == 3) ui.diamond(c, cx, cy, r, col)
            else {
                const w = Math.max(1, Math.idiv(r, 2))
                c.fillRect(cx - r, cy - w, 2 * r + 1, 2 * w + 1, col)
                c.fillRect(cx - w, cy - r, 2 * w + 1, 2 * r + 1, col)
            }
        } else if (k == pattern.K_NUM) {
            const s = "" + a
            if (size >= 28 && s.length <= 2) c.print(s, cx - s.length * 6, cy - 7, art.WHITE, ui.BIG)
            else c.print(s, cx - s.length * 3, cy - 3, art.WHITE, ui.F)
        } else if (k == pattern.K_ARROW) {
            ui.arrow(c, cx, cy, a, r, COLOURS[b])
        } else if (k == pattern.K_PIX) {
            // a 3x3 pixel ring; one pixel is lit
            const d = size >= 28 ? 7 : 5
            const step = d + 1
            const x0 = cx - Math.idiv(3 * step - 1, 2)
            const y0 = cy - Math.idiv(3 * step - 1, 2)
            for (let p = 0; p < 9; p++) {
                const col = p % 3
                const row = Math.idiv(p, 3)
                c.fillRect(x0 + col * step, y0 + row * step, d, d, p == 4 ? art.BG : art.DBLUE)
            }
            c.fillRect(x0 + pg.RING_X[a] * step, y0 + pg.RING_Y[a] * step, d, d, COLOURS[b])
        } else if (k == pattern.K_DOTS) {
            // dots on a 3x3 grid, filled row by row
            // square dots: 3 px in the row, 4 px in the bigger choice tiles (easy to count)
            const d = size >= 28 ? 4 : 3
            const step = d + 3
            for (let i = 0; i < a; i++) {
                const dx = (i % 3 - 1) * step
                const dy = (Math.idiv(i, 3) - 1) * step
                c.fillRect(cx + dx - Math.idiv(d, 2), cy + dy - Math.idiv(d, 2), d, d, COLOURS[b])
            }
        }
    }
}

class PatternGame extends Puzzle {
    level: number
    q: pattern.Q
    qn: number             // question number, 0-based
    sel: number
    crossed: boolean[]
    mistakes: number
    solvedAt: number       // when this question was answered right (0 = not yet)
    phase: number          // blink phase last drawn

    constructor(level: number) {
        super()
        this.level = level
        this.qn = 0
        this.mistakes = 0
        this.phase = 0
        this.newQuestion()
    }

    newQuestion() {
        this.q = pattern.make(this.level)
        this.sel = 1
        this.crossed = [false, false, false]
        this.solvedAt = 0
        this.msg = ""
        this.led = art.LED_THINK
        this.dirty = true
    }

    key(b: number) {
        if (this.done || this.solvedAt > 0) return
        if (b == pz.BTN_LEFT) { this.sel = (this.sel + 2) % 3; sfx.move() }
        else if (b == pz.BTN_RIGHT) { this.sel = (this.sel + 1) % 3; sfx.move() }
        else if (b == pz.BTN_A) {
            if (this.crossed[this.sel]) { sfx.locked(); return }
            if (this.sel == this.q.answer) {
                this.solvedAt = game.runtime()
                this.say(txt.T("Yes! You found the rule.", "Ya! Peraturan ditemui."), art.GREEN)
                this.led = art.LED_TICK
                sfx.good()
            } else {
                this.crossed[this.sel] = true
                this.mistakes++
                this.say(txt.T("Not quite. Look again!", "Belum tepat. Lihat semula!"), art.RED)
                leds.flash(art.LED_CROSS, 500)
                sfx.bad()
            }
        }
        this.dirty = true
    }

    update(now: number) {
        if (this.solvedAt > 0 && now - this.solvedAt > 900) {
            this.qn++
            if (this.qn >= pattern.QUESTIONS) {
                this.stars = pattern.starsFor(this.mistakes)
                this.done = true
            } else this.newQuestion()
        }
        // the gap blinks
        const ph = Math.idiv(now, 400) % 2
        if (ph != this.phase) { this.phase = ph; this.dirty = true }
    }

    help(): string {
        return txt.T("LEFT/RIGHT:CHOOSE  A:ANSWER", "KIRI/KANAN:PILIH  A:JAWAB")
    }

    draw(c: Image) {
        const q = this.q
        // the row
        for (let i = 0; i < pattern.LEN; i++) {
            const x = 4 + i * 26
            if (i == q.hole && this.solvedAt == 0) {
                ui.panel(c, x, pg.ROW_Y, pg.TILE, pg.TILE, art.BLACK)
                ui.frame(c, x, pg.ROW_Y, pg.TILE, pg.TILE, ui.blinkOn() ? art.YELLOW : art.GREY)
                ui.centerAt(c, "?", x + 11, pg.ROW_Y + 7, art.YELLOW)
            } else {
                pg.drawTile(c, q.seq[i], x, pg.ROW_Y, pg.TILE)
                if (i == q.hole) ui.frame(c, x, pg.ROW_Y, pg.TILE, pg.TILE, art.GREEN)
            }
        }
        ui.center(c, txt.T("Which tile fills the gap?", "Petak mana yang hilang?"), 52, art.SKY)
        // the choices
        for (let i = 0; i < 3; i++) {
            const x = 20 + i * 45
            pg.drawTile(c, q.choices[i], x, pg.CH_Y, pg.CH_SIZE)
            if (this.crossed[i]) {
                c.drawLine(x + 2, pg.CH_Y + 2, x + pg.CH_SIZE - 3, pg.CH_Y + pg.CH_SIZE - 3, art.RED)
                c.drawLine(x + 2, pg.CH_Y + pg.CH_SIZE - 3, x + pg.CH_SIZE - 3, pg.CH_Y + 2, art.RED)
            }
            if (i == this.sel) ui.frame(c, x - 2, pg.CH_Y - 2, pg.CH_SIZE + 4, pg.CH_SIZE + 4, art.YELLOW)
        }
        // progress: one dot per question
        for (let i = 0; i < pattern.QUESTIONS; i++) {
            const col = i < this.qn ? art.GREEN : i == this.qn ? art.WHITE : art.GREY
            c.fillCircle(80 - 24 + i * 12, 102, 3, col)
        }
        this.drawMsg(c, 110)
    }
}
