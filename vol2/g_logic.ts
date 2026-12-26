// ============================================================
//  Lamp Logic screen. Rules in gates.ts.
//  Switches on the left, gates in the middle, lamps on the
//  right. Wires are yellow when they carry a 1.
//  UP/DOWN choose a switch, A flips it. Stars from the flips.
// ============================================================

class LogicGame extends Puzzle {
    L: gates.Level
    sw: number[]
    sel: number
    flips: number
    best: number
    winAt: number

    constructor(level: number) {
        super()
        this.L = gates.LEVELS[level]
        this.sw = []
        for (let i = 0; i < this.L.n; i++) this.sw.push(this.L.start[i])
        this.sel = 0
        this.flips = 0
        this.best = gates.minFlips(this.L)
        this.winAt = 0
        this.led = art.LED_BULB_OFF
    }

    key(b: number) {
        if (this.done || this.winAt > 0) return
        const n = this.L.n
        if (b == pz.BTN_UP) { this.sel = (this.sel + n - 1) % n; sfx.move() }
        else if (b == pz.BTN_DOWN) { this.sel = (this.sel + 1) % n; sfx.move() }
        else if (b == pz.BTN_A) {
            this.sw[this.sel] = 1 - this.sw[this.sel]
            this.flips++
            sfx.tick()
            if (gates.solved(this.L, this.sw)) {
                this.stars = pz.starsFor(this.flips, this.best)
                this.say(txt.T("Every lamp is right!", "Semua lampu betul!"), art.GREEN)
                this.led = art.LED_BULB
                this.winAt = game.runtime() + 1000
                sfx.win()
            }
        }
        this.dirty = true
    }

    update(now: number) {
        if (this.winAt > 0 && now >= this.winAt) this.done = true
    }

    help(): string {
        return txt.T("UP/DOWN:SWITCH  A:FLIP", "ATAS/BAWAH:SUIS  A:TUKAR")
    }

    gateName(t: number): string {
        if (t == gates.AND) return txt.T("AND", "DAN")
        if (t == gates.OR) return txt.T("OR", "ATAU")
        return txt.T("NOT", "TAK")
    }

    drawWire(c: Image, src: number, x2: number, y2: number, on: boolean) {
        const w = gates.wire(this.L, src, x2, y2)
        const col = on ? art.YELLOW : art.GREY
        for (let s = 0; s < 3; s++)
            c.drawLine(w[s * 4], w[s * 4 + 1], w[s * 4 + 2], w[s * 4 + 3], col)
        if (w[5] != w[7]) c.fillRect(w[4] - 1, w[5] - 1, 2, 2, col)    // a dot where the wire bends
    }

    draw(c: Image) {
        const L = this.L
        const v = gates.evaluate(L, this.sw)
        const ng = gates.ngates(L)
        // wires first, so the boxes sit on top
        for (let g = 0; g < ng; g++) {
            const t = L.gates[g * 5]
            for (let k = 0; k < (t == gates.NOT ? 1 : 2); k++) {
                const src = L.gates[g * 5 + 1 + k]
                const p = gates.inPort(L, g, k)
                this.drawWire(c, src, p[0], p[1], v[src] == 1)
            }
        }
        for (let k = 0; k < gates.nlamps(L); k++) {
            const src = L.lamps[k * 2]
            const p = gates.outPort(L, src)
            this.drawWire(c, src, gates.LAMP_X - gates.LAMP_R - 1, p[1], v[src] == 1)
        }
        // switches
        for (let i = 0; i < L.n; i++) {
            const y = L.sy[i]
            const on = this.sw[i] == 1
            ui.panel(c, gates.SW_X, y, gates.SW_W, gates.SW_H, on ? art.GREEN : art.PANEL)
            c.print("ABCD".charAt(i), gates.SW_X + 1, y + 2, art.WHITE, ui.F)
            c.print(on ? "1" : "0", gates.SW_X + 11, y + 2, on ? art.WHITE : art.LIGHT, ui.F)
            if (i == this.sel && ui.blinkOn())
                ui.frame(c, gates.SW_X - 2, y - 2, gates.SW_W + 4, gates.SW_H + 4, art.YELLOW)
        }
        // gates
        for (let g = 0; g < ng; g++) {
            const x = L.gates[g * 5 + 3]
            const y = L.gates[g * 5 + 4]
            const out = v[L.n + g] == 1
            ui.panel(c, x, y, gates.GW, gates.GH, art.DBLUE)
            ui.frame(c, x, y, gates.GW, gates.GH, out ? art.YELLOW : art.LIGHT)
            const s = this.gateName(L.gates[g * 5])
            c.print(s, x + 13 - s.length * 3, y + 3, art.WHITE, ui.F)
        }
        // lamps: a label says what each must show; a green ring when it is right
        for (let k = 0; k < gates.nlamps(L); k++) {
            const src = L.lamps[k * 2]
            const want = L.lamps[k * 2 + 1]
            const y = gates.outPort(L, src)[1]
            const on = v[src] == 1
            const cx = gates.LAMP_X
            if (on) c.fillCircle(cx, y, gates.LAMP_R + 2, art.ORANGE)
            c.fillCircle(cx, y, gates.LAMP_R, on ? art.YELLOW : art.GREY)
            if ((on ? 1 : 0) == want) c.drawCircle(cx, y, gates.LAMP_R + 3, art.GREEN)
            const lab = want == 1 ? txt.T("ON", "NYALA") : txt.T("OFF", "PADAM")
            ui.tinyCenterAt(c, lab, 146, y - 15, want == 1 ? art.YELLOW : art.LIGHT)
        }
        this.drawMsg(c, 110)
    }
}
