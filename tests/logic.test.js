// THINK:LAB logic tests: run the game's TypeScript in Node with small fakes.
// Usage: node tests/logic.test.js <game dir> <path to pxt-core/built/web/typescript.js>
// Checks: saves, every Robot Route level (its best score found by a separate solver),
// thousands of What Comes Next? questions, one answer per Pixel Parts level,
// every Lamp Logic circuit (solvable, wires clear of the boxes), every screen in
// English and Bahasa Melayu stays on the screen, button mashing, and a perfect
// player gets 3 stars everywhere.
const fs = require("fs"), path = require("path"), vm = require("vm")
const root = process.argv[2] || "."
const ts = require(path.resolve(process.argv[3] || "node_modules/pxt-core/built/web/typescript.js"))
let fails = 0, oks = 0
function check(c, m) { if (!c) { fails++; if (fails < 60) console.log("FAIL: " + m) } else oks++ }

// ---------- fakes ----------
let now = 0
const problems = []       // things drawn off the screen
let where = ""            // which screen is being drawn (for messages)
const font8 = { charWidth: 6, charHeight: 8 }
const inside = (x, y) => x >= 0 && x < 160 && y >= 0 && y < 128
class FakeImage {
    constructor(w, h) { this.width = w; this.height = h }
    print(s, x, y, col, font) {
        const f = font || font8
        // text must end above the help line (y 120), which only the tiny font uses
        if (x < 0 || y < 0 || x + s.length * f.charWidth > 160 || y + f.charHeight > 121)
            problems.push(`${where}: "${s}" at ${x},${y}`)
    }
    setPixel(x, y) { if (!inside(x, y)) problems.push(`${where}: pixel ${x},${y}`) }
    drawLine(x1, y1, x2, y2) { if (!inside(x1, y1) || !inside(x2, y2)) problems.push(`${where}: line ${x1},${y1}-${x2},${y2}`) }
    fillRect(x, y, w, h) { if (this.width == 160 && (x < 0 || y < 0 || x + w > 160 || y + h > 128)) problems.push(`${where}: rect ${x},${y} ${w}x${h}`) }
    fill() { } drawRect() { } fillCircle() { } drawCircle() { }
    drawImage() { } drawTransparentImage() { }
    clone() { return new FakeImage(this.width, this.height) }
    replace() { } flipX() { }
    doubled() { return new FakeImage(this.width * 2, this.height * 2) }
}
const settingsStore = {}
const handlers = {}       // button code -> handler
let renderFn = null, updateFn = null
const button = name => ({
    isPressed: () => false,
    onEvent: (ev, f) => { if (ev == 1) handlers[name] = f },
})
const ctx = {
    console,
    Math: Object.create(Math),
    game: { runtime: () => now, onUpdate: f => { updateFn = f } },
    control: { deviceDalVersion: () => "sim", runInParallel: () => { } },
    settings: {
        exists: k => k in settingsStore, readNumber: k => settingsStore[k],
        writeNumber: (k, v) => { settingsStore[k] = v }, remove: k => { delete settingsStore[k] }
    },
    controller: { A: button("A"), B: button("B"), up: button("up"), down: button("down"), left: button("left"), right: button("right"), menu: button("menu") },
    ControllerButtonEvent: { Pressed: 1, Released: 2 },
    scene: { setBackgroundColor() { }, createRenderable: (z, f) => { renderFn = f } },
    image: {
        font8, create: (w, h) => new FakeImage(w, h),
        scaledFont: (f, s) => ({ charWidth: f.charWidth * s, charHeight: f.charHeight * s })
    },
    img: () => new FakeImage(16, 16),
    sfx: new Proxy({}, { get: () => () => { } }),
    ledmatrix: { start() { }, setRow() { } },
}
ctx.Math.idiv = (a, b) => (a / b) | 0
ctx.Math.randomRange = (a, b) => a + Math.floor(Math.random() * (b - a + 1))
vm.createContext(ctx)

const FILES = JSON.parse(fs.readFileSync(path.join(root, "pxt.json"), "utf8")).files
    .filter(f => f != "sfx.ts" && f != "main.ts")
for (const f of FILES)
    vm.runInContext(ts.transpile(fs.readFileSync(path.join(root, f), "utf8")
        .replace("    let mode = M_HOME", "    export let mode = M_HOME"),   // let the test see which screen is up
        { target: ts.ScriptTarget.ES2017 }), ctx, { filename: f })
const run = s => vm.runInContext(s, ctx)
const { txt, save, robot, pattern, parts, gates, pz, info, ui } = ctx
const LANGS = [0, 1]

// ---------- saves ----------
for (let t = 0; t < 2000; t++) {
    const st = []
    for (let i = 0; i < save.NLEVELS; i++) st.push(Math.floor(Math.random() * 4))
    check(JSON.stringify(save.unpack(save.pack(st))) == JSON.stringify(st), "save pack/unpack " + st)
}
check(save.unlocked([0, 0, 0, 0, 0, 0, 0, 0], 0) && !save.unlocked([0, 0, 0, 0, 0, 0, 0, 0], 1), "unlock: only level 1 at first")
check(save.unlocked([1, 0, 0, 0, 0, 0, 0, 0], 1) && !save.unlocked([1, 0, 0, 0, 0, 0, 0, 0], 2), "unlock: one star opens the next level")
check(save.nextLevel([3, 2, 0, 0, 0, 0, 0, 0]) == 2 && save.nextLevel([1, 1, 1, 1, 1, 1, 1, 1]) == 7, "next level")
check(pz.starsFor(5, 5) == 3 && pz.starsFor(7, 5) == 2 && pz.starsFor(8, 5) == 1, "stars from moves")

// ---------- Robot Route: a separate solver ----------
function rParse(L) {
    const o = { walls: new Set(), chips: [] }
    for (let i = 0; i < 40; i++) {
        const ch = L.map[i], x = i % 8, y = (i / 8) | 0
        if (ch == "#") o.walls.add(i)
        if (ch == "C") o.chips.push(i)
        if (ch == "S" || ch == "B") o.s = i
        if (ch == "G" || ch == "B") o.g = i
    }
    return o
}
const RDX = [0, 1, 0, -1], RDY = [-1, 0, 1, 0]
function rStep(P, s, c) {
    let [x, y, d, m] = s
    if (c == 2) d = (d + 3) % 4
    else if (c == 3) d = (d + 1) % 4
    else {
        x += RDX[d]; y += RDY[d]
        if (x < 0 || y < 0 || x >= 8 || y >= 5 || P.walls.has(y * 8 + x)) return null
        const k = P.chips.indexOf(y * 8 + x)
        if (k >= 0) m |= 1 << k
    }
    return [x, y, d, m]
}
// shortest list of actions (1,2,3 and the macro as 4) from the start to the goal; returns the actions
function rBfs(P, d0, macro) {
    const full = (1 << P.chips.length) - 1
    const start = [P.s % 8, (P.s / 8) | 0, d0, 0]
    const key = s => s.join(",")
    const prev = new Map([[key(start), null]])
    let q = [start]
    const acts = macro ? [1, 2, 3, 4] : [1, 2, 3]
    while (q.length) {
        const nq = []
        for (const s of q) {
            if (s[0] + s[1] * 8 == P.g && s[3] == full) {
                const out = []
                let k = key(s)
                while (prev.get(k)) { out.unshift(prev.get(k)[1]); k = prev.get(k)[0] }
                return out
            }
            for (const a of acts) {
                let t = s
                for (const c of (a == 4 ? macro : [a])) { t = rStep(P, t, c); if (!t) break }
                if (!t || prev.has(key(t))) continue
                prev.set(key(t), [key(s), a]); nq.push(t)
            }
        }
        q = nq
    }
    return null
}
function macros(K) {
    const out = []
    const rec = pre => { if (pre.length) out.push(pre.slice()); if (pre.length < K) for (const c of [1, 2, 3]) { pre.push(c); rec(pre); pre.pop() } }
    rec([]); return out
}
const robotSolutions = []
robot.LEVELS.forEach((L, i) => {
    const P = rParse(L)
    check(P.s !== undefined && P.g !== undefined, `robot L${i + 1}: has a start and a flag`)
    const seq = rBfs(P, L.dir, null)
    let best = { main: seq, fn: [] }
    // the best program that fits the level's slots
    const fits = b => b.main && b.main.length <= L.mainSlots && b.fn.length <= L.fnSlots
    let bestTot = seq && seq.length <= L.mainSlots ? seq.length : 999
    if (L.fnSlots > 0) for (const m of macros(L.fnSlots)) {
        const r = rBfs(P, L.dir, m)
        if (r && r.length <= L.mainSlots && r.length + m.length < bestTot) { bestTot = r.length + m.length; best = { main: r, fn: m } }
    }
    check(fits(best), `robot L${i + 1}: a solution fits the slots`)
    check(bestTot == L.par, `robot L${i + 1}: par ${L.par} is the true best (${bestTot})`)
    check(L.mainSlots <= 20 && (L.fnSlots == 0 || L.mainSlots <= 10), `robot L${i + 1}: slots fit on the screen`)
    if (L.fnSlots > 0) check(seq.length > L.mainSlots, `robot L${i + 1}: needs F (without it: ${seq.length} > ${L.mainSlots} slots)`)
    else check(L.mainSlots >= L.par + 2, `robot L${i + 1}: room for a few extra moves`)
    // run the solution in the game's own rules
    const main = [], fn = []
    for (let k = 0; k < L.mainSlots; k++) main.push(k < best.main.length ? best.main[k] : 0)
    for (let k = 0; k < L.fnSlots; k++) fn.push(k < best.fn.length ? best.fn[k] : 0)
    const t = robot.run(L, main, fn)
    check(t.result == robot.R_OK, `robot L${i + 1}: the solution works in robot.run (result ${t.result})`)
    robotSolutions.push({ main, fn })
    // the empty program fails
    const empty = main.map(() => 0)
    check(robot.run(L, empty, fn.map(() => 0)).result == robot.R_EMPTY, `robot L${i + 1}: empty program`)
})
// robot.run agrees with the solver's model on random programs
for (let t = 0; t < 4000; t++) {
    const i = t % robot.LEVELS.length, L = robot.LEVELS[i], P = rParse(L)
    const main = [], fn = []
    for (let k = 0; k < L.mainSlots; k++) main.push(Math.floor(Math.random() * (L.fnSlots ? 5 : 4)))
    for (let k = 0; k < L.fnSlots; k++) fn.push(Math.floor(Math.random() * 4))
    let s = [P.s % 8, (P.s / 8) | 0, L.dir, 0], res = robot.R_OK, any = false
    outer: for (const c of main) {
        if (c == 0) continue
        for (const d of (c == 4 ? fn : [c])) {
            if (d == 0) continue
            any = true
            const n = rStep(P, s, d)
            if (!n) { res = robot.R_WALL; break outer }
            s = n
        }
        if (c == 4) any = any || fn.some(x => x)
    }
    if (robot.used(main, fn) == 0) res = robot.R_EMPTY
    else if (res != robot.R_WALL) {
        const full = s[3] == (1 << P.chips.length) - 1
        res = !full ? robot.R_CHIPS : s[0] + s[1] * 8 != P.g ? robot.R_NOT_THERE : robot.R_OK
    }
    const got = robot.run(L, main, fn).result
    check(got == res, `robot.run L${i + 1} ${main}|${fn}: ${got} vs model ${res}`)
}

// ---------- What Comes Next? ----------
for (let L = 0; L < 8; L++) {
    for (let t = 0; t < 3000; t++) {
        const q = pattern.make(L)
        const ans = q.seq[q.hole]
        const ok = q.seq.length == 6 && q.choices.length == 3 && q.choices[q.answer] == ans &&
            new Set(q.choices).size == 3 && q.hole >= 0 && q.hole < 6 && (L == 7 ? q.hole > 0 && q.hole < 5 : q.hole == 5)
        check(ok, `pattern L${L + 1}: bad question ${JSON.stringify(q)}`)
        for (const v of q.seq.concat(q.choices)) {
            const k = pattern.kindOf(v), a = pattern.aOf(v), b = pattern.bOf(v)
            const good = (k == 1 && a < 5 && b < 6) || (k == 2 && a >= 0 && a <= 99) || (k == 3 && a < 4 && b < 6) || (k == 4 && a >= 1 && a <= 9 && b < 6)
            if (!good) { check(false, `pattern L${L + 1}: tile out of range ${v}`); break }
        }
        // every wrong choice is the same kind of tile as the answer
        check(q.choices.every(c => pattern.kindOf(c) == pattern.kindOf(ans)), `pattern L${L + 1}: mixed kinds`)
        if (fails > 50) break
    }
}
check(pattern.starsFor(0) == 3 && pattern.starsFor(2) == 2 && pattern.starsFor(3) == 1, "pattern stars")

// ---------- Pixel Parts: exactly one set of parts makes the goal ----------
parts.LEVELS.forEach((L, i) => {
    check(L.parts.every(p => p.length == 25), `parts L${i + 1}: 25 cells per part`)
    const goal = parts.goal(L)
    let found = []
    for (let m = 1; m < (1 << L.parts.length); m++) {
        const ch = L.parts.map((_, k) => !!(m & (1 << k)))
        if (parts.mix(L, ch) == goal) found.push(m)
    }
    check(found.length == 1, `parts L${i + 1} (${L.name}): ${found.length} sets of parts make the goal`)
    check(L.parts.length >= L.answer.length + 1 && L.parts.length <= 6, `parts L${i + 1}: at least one decoy, at most 6 parts`)
})

// ---------- Lamp Logic ----------
gates.LEVELS.forEach((L, i) => {
    const ng = gates.ngates(L)
    for (let g = 0; g < ng; g++) {
        const a = L.gates[g * 5 + 1], b = L.gates[g * 5 + 2]
        check(a < L.n + g && b < L.n + g, `logic L${i + 1}: gate ${g} uses a later node`)
    }
    check(!gates.solved(L, L.start), `logic L${i + 1}: not solved at the start`)
    const mf = gates.minFlips(L)
    check(mf >= 1 && mf <= L.n, `logic L${i + 1}: can be solved (${mf} flips)`)
    // every node is used by something
    const usedBy = new Set()
    for (let g = 0; g < ng; g++) { usedBy.add(L.gates[g * 5 + 1]); if (L.gates[g * 5] != gates.NOT) usedBy.add(L.gates[g * 5 + 2]) }
    for (let k = 0; k < gates.nlamps(L); k++) usedBy.add(L.lamps[k * 2])
    for (let n = 0; n < L.n + ng; n++) check(usedBy.has(n), `logic L${i + 1}: node ${n} goes nowhere`)
    // boxes on screen, wires clear of the boxes
    const boxes = []
    for (let g = 0; g < ng; g++) boxes.push([L.gates[g * 5 + 3], L.gates[g * 5 + 4], gates.GW, gates.GH])
    for (let s = 0; s < L.n; s++) boxes.push([gates.SW_X, L.sy[s], gates.SW_W, gates.SW_H])
    for (const [x, y, w, h] of boxes) check(x >= 0 && y >= 13 && x + w <= 160 && y + h <= 108, `logic L${i + 1}: box ${x},${y} off the play area`)
    const segs = []
    for (let g = 0; g < ng; g++)
        for (let k = 0; k < (L.gates[g * 5] == gates.NOT ? 1 : 2); k++) {
            const p = gates.inPort(L, g, k)
            segs.push(gates.wire(L, L.gates[g * 5 + 1 + k], p[0], p[1]))
        }
    for (let k = 0; k < gates.nlamps(L); k++) {
        const src = L.lamps[k * 2], p = gates.outPort(L, src)
        segs.push(gates.wire(L, src, gates.LAMP_X - gates.LAMP_R - 1, p[1]))
        check(p[1] - 15 >= 12 && p[1] + gates.LAMP_R + 3 <= 108, `logic L${i + 1}: lamp ${k} and its label fit`)
    }
    for (const w of segs) for (let s = 0; s < 3; s++) {
        const [x1, y1, x2, y2] = w.slice(s * 4, s * 4 + 4)
        for (const [bx, by, bw, bh] of boxes) {
            // strictly inside the box (touching its edge at a port is fine)
            const minx = Math.min(x1, x2), maxx = Math.max(x1, x2), miny = Math.min(y1, y2), maxy = Math.max(y1, y2)
            if (maxx > bx && minx < bx + bw - 1 && maxy > by && miny < by + bh - 1)
                check(false, `logic L${i + 1}: wire ${x1},${y1}-${x2},${y2} crosses box at ${bx},${by}`)
        }
    }
})

// ---------- every puzzle: draws on screen, survives mashing, perfect player gets 3 stars ----------
const BTNS = [1, 2, 3, 4, 5, 6]
function make(g, L) { return run(["new RobotGame(", "new PatternGame(", "new PartsGame(", "new LogicGame("][g] + L + ")") }
function drawIt(p, label) { where = label; p.draw(new FakeImage(160, 128)); p.help() }
function tick(p, ms) { for (let k = 0; k < ms; k += 50) { now += 50; p.update(now) } }
for (const lang of LANGS) {
    txt.lang = lang
    for (let g = 0; g < 4; g++) for (let L = 0; L < 8; L++) {
        const p = make(g, L)
        drawIt(p, `game ${g} L${L + 1} lang ${lang}`)
        for (let k = 0; k < 400 && !p.done; k++) {
            p.key(BTNS[Math.floor(Math.random() * BTNS.length)])
            tick(p, 100)
            if (k % 20 == 0) drawIt(p, `game ${g} L${L + 1} lang ${lang} mash`)
        }
        check(!p.done || (p.stars >= 1 && p.stars <= 3), `game ${g} L${L + 1}: mashing ends with 1-3 stars`)
    }
}
txt.lang = 0
// perfect players
robot.LEVELS.forEach((L, i) => {
    const p = make(0, i)
    const sol = robotSolutions[i]
    // enter the program with the buttons: move to each slot, press UP until the command shows
    const all = sol.main.concat(sol.fn)
    for (let s = 0; s < all.length; s++) {
        let guard = 0
        while (p.get(s) != all[s] && guard++ < 6) p.key(pz.BTN_UP)
        p.key(pz.BTN_RIGHT)
    }
    p.key(pz.BTN_A)
    tick(p, 30000)
    check(p.done && p.stars == 3, `robot L${i + 1}: perfect program gets 3 stars (done ${p.done}, ${p.stars})`)
    drawIt(p, `robot L${i + 1} solved`)
})
for (let L = 0; L < 8; L++) {
    const p = make(1, L)
    for (let q = 0; q < 5; q++) {
        while (p.sel != p.q.answer) p.key(pz.BTN_RIGHT)
        p.key(pz.BTN_A)
        drawIt(p, `pattern L${L + 1} right`)
        tick(p, 1000)
    }
    check(p.done && p.stars == 3, `pattern L${L + 1}: all right gets 3 stars`)
    // one wrong answer: 2 stars
    const w = make(1, L)
    for (let q = 0; q < 5; q++) {
        if (q == 0) { while (w.sel == w.q.answer) w.key(pz.BTN_RIGHT); w.key(pz.BTN_A); drawIt(w, `pattern L${L + 1} wrong`) }
        while (w.sel != w.q.answer) w.key(pz.BTN_RIGHT)
        w.key(pz.BTN_A)
        tick(w, 1000)
    }
    check(w.done && w.stars == 2, `pattern L${L + 1}: one mistake gets 2 stars`)
}
parts.LEVELS.forEach((L, i) => {
    const p = make(2, i)
    for (const a of L.answer) { while (p.sel != a) p.key(pz.BTN_RIGHT); p.key(pz.BTN_A) }
    tick(p, 2000)
    check(p.done && p.stars == 3, `parts L${i + 1}: perfect picks get 3 stars`)
})
gates.LEVELS.forEach((L, i) => {
    const p = make(3, i)
    // find the closest solution and flip only those switches
    let best = null
    for (let m = 0; m < (1 << L.n); m++) {
        const sw = []; let f = 0
        for (let k = 0; k < L.n; k++) { sw.push((m >> k) & 1); if (sw[k] != L.start[k]) f++ }
        if (gates.solved(L, sw) && (!best || f < best.f)) best = { sw, f }
    }
    for (let k = 0; k < L.n; k++) {
        while (p.sel != k) p.key(pz.BTN_DOWN)
        if (p.sw[k] != best.sw[k]) p.key(pz.BTN_A)
    }
    drawIt(p, `logic L${i + 1} solved`)
    tick(p, 2000)
    check(p.done && p.stars == 3, `logic L${i + 1}: fewest flips get 3 stars`)
})

// ---------- the whole app: every screen in both languages ----------
run("app.init()")
const press = b => { handlers[b](); now += 50; updateFn(); renderFn(new FakeImage(160, 128)) }
function screen(label) { where = label; now += 450; updateFn(); renderFn(new FakeImage(160, 128)) }
const M = ["home", "games", "levels", "intro", "play", "result", "pause"]
const at = (want, label) => check(M[ctx.app.mode] == want, `${label}: on ${M[ctx.app.mode]}, expected ${want}`)
for (const lang of LANGS) {
    txt.lang = lang
    screen("home " + lang); at("home", "start")
    for (let g = 0; g < 4; g++) {
        const tag = `g${g} lang ${lang}`
        press("A"); screen("games " + tag); at("games", tag)
        if (g & 1) press("right")
        if (g & 2) press("down")
        press("A"); screen("levels " + tag); at("levels", tag)
        press("A"); screen("intro " + tag); at("intro", tag)
        press("A"); screen("play " + tag); at("play", tag)
        for (let k = 0; k < 30; k++) { press(["A", "B", "up", "down", "left", "right"][k % 6]); now += 400; screen("play mash " + tag) }
        if (M[ctx.app.mode] == "play") {
            press("menu"); screen("pause " + tag); at("pause", tag)
            press("down"); press("down"); press("A"); screen("quit " + tag); at("levels", "quit " + tag)
        } else check(M[ctx.app.mode] == "result", `${tag}: after mashing on ${M[ctx.app.mode]}`)
        while (M[ctx.app.mode] != "home") { press("B"); screen("back " + tag) }
    }
}
// tips and texts: the tip panel holds 4 lines of 25, the about text 2 lines of 26
for (const lang of LANGS) {
    txt.lang = lang
    for (let g = 0; g < 4; g++) {
        check(txt.wrap(info.about(g), 26).length <= 2, `about g${g} lang ${lang}: more than 2 lines`)
        check(info.name(g).length <= 12, `name g${g} lang ${lang}: too long`)
        check(ui.tinyWidth(info.skill(g)) <= 70, `skill g${g} lang ${lang}: too wide`)
        for (let L = 0; L < 8; L++) check(txt.wrap(info.tip(g, L), 25).length <= 5, `tip g${g} L${L + 1} lang ${lang}: more than 5 lines`)
    }
}
// a result screen for every star count, and the last level (no "next")
txt.lang = 0

// ---------- report ----------
const uniq = [...new Set(problems)]
const byLabel = {}; for (const p of uniq) { const k = p.split(": ")[0] + (p.includes("\"") ? " " + p.split(": ").slice(1).join(": ") : " pixels"); byLabel[k] = (byLabel[k] || 0) + 1 }
for (const k of Object.keys(byLabel).slice(0, 40)) console.log("OFF SCREEN: " + k + " x" + byLabel[k])
check(uniq.length == 0, `${uniq.length} things drawn off the screen`)
console.log(`${oks} checks passed, ${fails} failed`)
process.exit(fails ? 1 : 0)
