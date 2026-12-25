// ============================================================
//  Robot Route screen. Rules in robot.ts.
//  Map 8x5 cells of 12 px at the top, the program slots below.
//  LEFT/RIGHT move between slots, UP/DOWN change the command,
//  B clears a slot, A runs the program (B stops it).
// ============================================================

namespace rg {
    export const MX = 4          // map left
    export const MY = 15         // map top
    export const CELL = 12
    export const SLOT_X = 22     // first program slot
    export const SLOT_P = 13     // slot pitch
    export const ROW1 = 80
    export const ROW2 = 95
}

class RobotGame extends Puzzle {
    L: robot.Level
    main: number[]
    fn: number[]
    cur: number              // cursor: 0..main-1 main slots, then F slots
    state: number            // 0 edit, 1 running, 2 showing the end of a run
    trace: robot.Trace
    step: number
    nextAt: number
    winAt: number


    constructor(level: number) {
        super()
        this.L = robot.LEVELS[level]
        this.main = []
        this.fn = []
        for (let i = 0; i < this.L.mainSlots; i++) this.main.push(robot.C_NONE)
        for (let i = 0; i < this.L.fnSlots; i++) this.fn.push(robot.C_NONE)
        this.cur = 0
        this.state = 0
        this.trace = null
        this.step = 0
        this.nextAt = 0
        this.winAt = 0
        this.led = art.LED_DIRS[this.L.dir]
    }

    nslots(): number { return this.main.length + this.fn.length }
    inFn(): boolean { return this.cur >= this.main.length }

    get(i: number): number {
        return i < this.main.length ? this.main[i] : this.fn[i - this.main.length]
    }
    set(i: number, v: number) {
        if (i < this.main.length) this.main[i] = v
        else this.fn[i - this.main.length] = v
    }

    /** commands the slot under the cursor can hold */
    choices(): number[] {
        if (this.fn.length > 0 && !this.inFn())
            return [robot.C_NONE, robot.C_FWD, robot.C_LEFT, robot.C_RIGHT, robot.C_FN]
        return [robot.C_NONE, robot.C_FWD, robot.C_LEFT, robot.C_RIGHT]
    }

    key(b: number) {
        if (this.done || this.winAt > 0) return
        if (this.state == 1) {
            // running: B stops
            if (b == pz.BTN_B) this.stopRun()
            return
        }
        if (this.state == 2) this.stopRun()
        const n = this.nslots()
        if (b == pz.BTN_LEFT) { this.cur = (this.cur + n - 1) % n; sfx.move() }
        else if (b == pz.BTN_RIGHT) { this.cur = (this.cur + 1) % n; sfx.move() }
        else if (b == pz.BTN_UP || b == pz.BTN_DOWN) {
            const ch = this.choices()
            let k = ch.indexOf(this.get(this.cur))
            if (k < 0) k = 0
            k = b == pz.BTN_UP ? (k + 1) % ch.length : (k + ch.length - 1) % ch.length
            this.set(this.cur, ch[k])
            sfx.tick()
        } else if (b == pz.BTN_B) {
            this.set(this.cur, robot.C_NONE)
            sfx.back()
        } else if (b == pz.BTN_A) {
            this.startRun()
        }
        this.dirty = true
    }

    startRun() {
        this.trace = robot.run(this.L, this.main, this.fn)
        if (this.trace.result == robot.R_EMPTY) {
            this.say(txt.T("Add some commands first.", "Masukkan arahan dahulu."), art.ORANGE)
            sfx.bad()
            return
        }
        this.state = 1
        this.step = 0
        this.nextAt = game.runtime() + 350
        this.say(txt.T("Running... B: stop", "Sedang jalan... B: henti"), art.SKY)
        sfx.select()
    }

    stopRun() {
        this.state = 0
        this.trace = null
        this.step = 0
        this.msg = ""
        this.led = art.LED_DIRS[this.L.dir]
        this.dirty = true
    }

    update(now: number) {
        if (this.winAt > 0 && now >= this.winAt) {
            this.done = true
            return
        }
        if (this.state != 1 || now < this.nextAt) return
        this.step++
        this.nextAt = now + 330
        const t = this.trace
        if (this.step < t.length()) {
            this.led = art.LED_DIRS[t.ds[this.step]]
            if (t.bump[this.step]) { sfx.bad(); leds.flash(art.LED_CROSS, 500) }
            else if (t.got[this.step] >= 0) { sfx.star(); leds.flash(art.LED_STAR, 300) }
            else sfx.move()
        } else {
            // the end of the run
            this.step = t.length() - 1
            this.state = 2
            const r = t.result
            if (r == robot.R_OK) {
                this.stars = pz.starsFor(robot.used(this.main, this.fn), this.L.par)
                this.say(txt.T("You did it!", "Berjaya!"), art.GREEN)
                this.led = art.LED_SMILE
                this.winAt = now + 900
                sfx.win()
            } else {
                if (r == robot.R_WALL) this.say(txt.T("Oops! You hit a wall.", "Aduh! Terlanggar dinding."), art.RED)
                else if (r == robot.R_CHIPS) this.say(txt.T("Collect every chip first.", "Kutip semua cip dahulu."), art.ORANGE)
                else this.say(txt.T("Not at the flag yet.", "Belum sampai ke bendera."), art.ORANGE)
                if (r != robot.R_WALL) sfx.bad()
            }
        }
        this.dirty = true
    }

    help(): string {
        if (this.state == 1) return txt.T("B:STOP", "B:HENTI")
        return txt.T("D-PAD:EDIT  B:CLEAR  A:RUN", "D-PAD:UBAH  B:PADAM  A:JALAN")
    }

    // ---------- drawing ----------
    draw(c: Image) {
        const L = this.L
        const S = rg.CELL
        // where the robot is, and which chips are gone
        let rx = 0, ry = 0, rd = L.dir
        let gotMask = 0
        let bump = false
        const s = robot.find(L, "S", "B")
        rx = s % robot.W
        ry = Math.idiv(s, robot.W)
        if (this.trace != null) {
            rx = this.trace.xs[this.step]
            ry = this.trace.ys[this.step]
            rd = this.trace.ds[this.step]
            bump = this.trace.bump[this.step]
            for (let i = 0; i <= this.step; i++)
                if (this.trace.got[i] >= 0) gotMask |= 1 << this.trace.got[i]
        }
        // the map
        const ch = robot.chips(L)
        c.fillRect(rg.MX - 1, rg.MY - 1, robot.W * S + 1, robot.H * S + 1, art.PANEL)
        for (let y = 0; y < robot.H; y++)
            for (let x = 0; x < robot.W; x++) {
                const px = rg.MX + x * S
                const py = rg.MY + y * S
                const k = robot.cell(L, x, y)
                c.fillRect(px, py, S - 1, S - 1, art.DBLUE)
                if (k == "#") {
                    c.fillRect(px, py, S - 1, S - 1, art.GREY)
                    c.drawLine(px, py + 5, px + S - 2, py + 5, art.PANEL)
                    c.drawLine(px + 5, py, px + 5, py + 5, art.PANEL)
                    c.drawLine(px + 2, py + 5, px + 2, py + S - 2, art.PANEL)
                    c.drawLine(px + 8, py + 5, px + 8, py + S - 2, art.PANEL)
                } else if (k == "G" || k == "B") {
                    c.drawLine(px + 3, py + 2, px + 3, py + 9, art.WHITE)
                    c.fillRect(px + 4, py + 2, 5, 4, art.RED)
                } else if (k == "C") {
                    let gone = false
                    for (let i = 0; i < ch.length; i++)
                        if (ch[i] == y * robot.W + x && (gotMask & (1 << i))) gone = true
                    if (!gone) {
                        c.fillRect(px + 3, py + 3, 5, 5, art.YELLOW)
                        c.setPixel(px + 5, py + 5, art.ORANGE)
                        c.drawLine(px + 2, py + 4, px + 2, py + 6, art.LIGHT)
                        c.drawLine(px + 8, py + 4, px + 8, py + 6, art.LIGHT)
                    }
                }
            }
        // the robot
        const bx = rg.MX + rx * S
        const by = rg.MY + ry * S
        ui.panel(c, bx + 1, by + 1, 9, 9, bump ? art.RED : art.BLUE)
        ui.arrow(c, bx + 5, by + 5, rd, 3, art.YELLOW)

        // the side panel: chips and the best number of commands
        const px = 104
        ui.panel(c, px, rg.MY - 1, 54, 61, art.PANEL)
        let got = 0
        for (let i = 0; i < ch.length; i++) if (gotMask & (1 << i)) got++
        c.fillRect(px + 5, rg.MY + 5, 5, 5, art.YELLOW)
        ui.print(c, got + "/" + ch.length, px + 14, rg.MY + 3, art.WHITE)
        ui.tiny(c, txt.T("BEST", "TERBAIK"), px + 5, rg.MY + 17, art.LIGHT)
        ui.print(c, "" + L.par, px + 5, rg.MY + 24, art.YELLOW)
        ui.tiny(c, txt.T("USED", "GUNA"), px + 5, rg.MY + 36, art.LIGHT)
        const used = robot.used(this.main, this.fn)
        ui.print(c, "" + used, px + 5, rg.MY + 43, used <= L.par ? art.GREEN : art.WHITE)

        // the program
        const hasFn = this.fn.length > 0
        ui.tiny(c, txt.T("MAIN", "UTAMA"), 1, rg.ROW1 + 4, art.LIGHT)
        if (hasFn) {
            c.fillRect(1, rg.ROW2 - 1, 18, 14, art.PURPLE)
            c.drawTransparentImage(art.ICON_FN, 5, rg.ROW2 + 1)
        }
        for (let i = 0; i < this.nslots(); i++) {
            let row = 0
            let col = i
            if (i >= this.main.length) { row = 1; col = i - this.main.length }
            else if (col >= 10) { row = 1; col -= 10 }
            const x = rg.SLOT_X + col * rg.SLOT_P
            const y = row == 0 ? rg.ROW1 : rg.ROW2
            this.drawSlot(c, x, y, this.get(i))
            // the command running now
            if (this.state == 1 && this.trace != null && this.step > 0) {
                const r = this.trace.rows[this.step]
                const sl = this.trace.slots[this.step]
                const idx = r == 1 ? this.main.length + sl : sl
                if (idx == i) ui.frame(c, x - 1, y - 1, 14, 14, art.WHITE)
            }
            if (i == this.cur && this.state == 0 && ui.blinkOn()) ui.frame(c, x - 1, y - 1, 14, 14, art.YELLOW)
        }
        this.drawMsg(c, 110)
    }

    drawSlot(c: Image, x: number, y: number, cmd: number) {
        if (cmd == robot.C_NONE) {
            ui.frame(c, x, y, 12, 12, art.GREY)
            return
        }
        let col = art.BLUE
        let im = art.ICON_FWD
        if (cmd == robot.C_LEFT) { col = art.ORANGE; im = art.ICON_LEFT }
        else if (cmd == robot.C_RIGHT) { col = art.ORANGE; im = art.ICON_RIGHT }
        else if (cmd == robot.C_FN) { col = art.PURPLE; im = art.ICON_FN }
        ui.panel(c, x, y, 12, 12, col)
        c.drawTransparentImage(im, x + 1, y + 1)
    }
}
