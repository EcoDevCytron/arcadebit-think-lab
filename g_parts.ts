// ============================================================
//  Pixel Parts screen. Rules in parts.ts.
//  The goal picture (left, also on the 5x5 LEDs), your mix of
//  parts (right) and the parts in a row below.
//  LEFT/RIGHT choose a part, A puts it in or takes it out.
//  Stars from the number of A presses.
// ============================================================

namespace ppg {
    export const GOAL_X = 12
    export const MIX_X = 113
    export const TOP = 18
    export const CELL = 7
    export const PART_Y = 70
    export const PART_P = 25     // part pitch
    export const PART_W = 22
}

class PartsGame extends Puzzle {
    L: parts.Level
    goal: string
    chosen: boolean[]
    sel: number
    presses: number
    winAt: number

    constructor(level: number) {
        super()
        this.L = parts.LEVELS[level]
        this.goal = parts.goal(this.L)
        this.chosen = []
        for (let i = 0; i < this.L.parts.length; i++) this.chosen.push(false)
        this.sel = 0
        this.presses = 0
        this.winAt = 0
        this.led = this.goal
    }

    key(b: number) {
        if (this.done || this.winAt > 0) return
        const n = this.L.parts.length
        if (b == pz.BTN_LEFT) { this.sel = (this.sel + n - 1) % n; sfx.move() }
        else if (b == pz.BTN_RIGHT) { this.sel = (this.sel + 1) % n; sfx.move() }
        else if (b == pz.BTN_A) {
            this.chosen[this.sel] = !this.chosen[this.sel]
            this.presses++
            const m = parts.mix(this.L, this.chosen)
            if (m == this.goal) {
                this.stars = pz.starsFor(this.presses, this.L.answer.length)
                this.say(txt.T("Perfect match!", "Padanan sempurna!"), art.GREEN)
                this.winAt = game.runtime() + 1000
                leds.flash(art.LED_TICK, 900)
                sfx.win()
            } else {
                this.msg = ""
                if (this.chosen[this.sel]) sfx.select()
                else sfx.back()
                // show the new mix on the LEDs for a moment
                leds.flash(m, 500)
            }
        }
        this.dirty = true
    }

    update(now: number) {
        if (this.winAt > 0 && now >= this.winAt) this.done = true
    }

    help(): string {
        return txt.T("LEFT/RIGHT:PART  A:IN/OUT", "KIRI/KANAN:BAHAGIAN  A:PILIH")
    }

    draw(c: Image) {
        const C = ppg.CELL
        const m = parts.mix(this.L, this.chosen)
        // the goal
        ui.panel(c, ppg.GOAL_X - 3, ppg.TOP - 3, 5 * C + 5, 5 * C + 5, art.PANEL)
        ui.ledGrid(c, ppg.GOAL_X, ppg.TOP, this.goal, C - 1, C, art.YELLOW, art.DBLUE)
        ui.tinyCenterAt(c, txt.T("GOAL", "SASARAN"), ppg.GOAL_X + 17, ppg.TOP + 40, art.YELLOW)
        // the mix: green = right, red = extra, grey outline = still missing
        ui.panel(c, ppg.MIX_X - 3, ppg.TOP - 3, 5 * C + 5, 5 * C + 5, art.PANEL)
        for (let p = 0; p < 25; p++) {
            const x = ppg.MIX_X + (p % 5) * C
            const y = ppg.TOP + Math.idiv(p, 5) * C
            const k = parts.compare(this.goal, m, p)
            if (k == 1) c.fillRect(x, y, C - 1, C - 1, art.GREEN)
            else if (k == 2) c.fillRect(x, y, C - 1, C - 1, art.RED)
            else {
                c.fillRect(x, y, C - 1, C - 1, art.DBLUE)
                if (k == 3) c.drawRect(x, y, C - 1, C - 1, art.LIGHT)
            }
        }
        ui.tinyCenterAt(c, txt.T("YOUR MIX", "CAMPURAN"), ppg.MIX_X + 17, ppg.TOP + 40, art.SKY)
        // the middle: = when they match
        const same = m == this.goal
        c.print(same ? "=" : "?", 74, ppg.TOP + 10, same ? art.GREEN : art.GREY, ui.BIG)
        ui.tinyCenterAt(c, txt.T(this.L.name, this.L.nameMs), 80, ppg.TOP + 32, art.WHITE)
        // the parts
        const n = this.L.parts.length
        const x0 = 80 - Math.idiv(n * ppg.PART_P - 3, 2)
        for (let i = 0; i < n; i++) {
            const x = x0 + i * ppg.PART_P
            ui.panel(c, x, ppg.PART_Y, ppg.PART_W, ppg.PART_W, this.chosen[i] ? art.BLUE : art.PANEL)
            ui.ledGrid(c, x + 1, ppg.PART_Y + 1, this.L.parts[i], 3, 4, art.WHITE, this.chosen[i] ? art.DBLUE : art.BG)
            if (i == this.sel) ui.frame(c, x - 2, ppg.PART_Y - 2, ppg.PART_W + 4, ppg.PART_W + 4, art.YELLOW)
            if (this.chosen[i]) c.fillRect(x + 7, ppg.PART_Y + 24, 8, 2, art.BLUE)
        }
        ui.center(c, txt.T("Pick the parts that match", "Pilih bahagian sepadan"), 99, art.SKY)
        this.drawMsg(c, 110)
    }
}
