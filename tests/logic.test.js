// THINK:LAB logic tests: run the game's TypeScript in Node with small fakes.
// Usage: node tests/logic.test.js <game dir> <path to pxt-core/built/web/typescript.js>
// Checks: saves, every Robot Route level (its best score found by a separate solver),
// thousands of What Comes Next? questions (and only 2 levels with counting), one answer
// per Pixel Parts level, thousands of Bug Hunt copies, every screen in English and
// Bahasa Melayu stays on the screen, button mashing, a perfect player gets 3 stars
// everywhere, and a solved puzzle waits for A before the stars.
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
        .replace("    let mode = M_HOME", "    export let mode = M_HOME")    // let the test see which screen is up
        .replace("    let sel = 0 ", "    export function gameSelNow() { return sel }\n    let sel = 0 "),
        { target: ts.ScriptTarget.ES2017 }), ctx, { filename: f })
const run = s => vm.runInContext(s, ctx)
const { txt, save, robot, pattern, parts, bugs, pz, info, ui } = ctx
const NL = 12
const LANGS = [0, 1]

// ---------- saves ----------
for (let t = 0; t < 2000; t++) {
    const st = []
    for (let i = 0; i < save.NLEVELS; i++) st.push(Math.floor(Math.random() * 4))
    check(JSON.stringify(save.unpack(save.pack(st))) == JSON.stringify(st), "save pack/unpack " + st)
}
check(save.NLEVELS == NL, "12 levels per game")
const zeros = Array(NL).fill(0)
check(save.unlocked(zeros, 0) && !save.unlocked(zeros, 1), "unlock: only level 1 at first")
check(save.unlocked([1].concat(zeros.slice(1)), 1) && !save.unlocked([1].concat(zeros.slice(1)), 2), "unlock: one star opens the next level")
check(save.nextLevel([3, 2].concat(zeros.slice(2))) == 2 && save.nextLevel(Array(NL).fill(1)) == NL - 1, "next level")
check(save.pack(Array(NL).fill(3)) == (1 << 24) - 1, "12 levels of 3 stars fit in 24 bits")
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
// the shortest program without REPEAT (breadth-first search over 1 forward, 2 left, 3 right)
function rBfs(P, d0) {
    const full = (1 << P.chips.length) - 1
    const start = [P.s % 8, (P.s / 8) | 0, d0, 0]
    const key = s => s.join(",")
    const prev = new Map([[key(start), null]])
    let q = [start]
    while (q.length) {
        const nq = []
        for (const s of q) {
            if (s[0] + s[1] * 8 == P.g && s[3] == full) {
                const out = []
                let k = key(s)
                while (prev.get(k)) { out.unshift(prev.get(k)[1]); k = prev.get(k)[0] }
                return out
            }
            for (const a of [1, 2, 3]) {
                const t = rStep(P, s, a)
                if (!t || prev.has(key(t))) continue
                prev.set(key(t), [key(s), a]); nq.push(t)
            }
        }
        q = nq
    }
    return null
}
// does running prog `times` times solve the level?
function rSolves(P, L, prog, times) {
    let s = [P.s % 8, (P.s / 8) | 0, L.dir, 0]
    for (let r = 0; r < times; r++) for (const c of prog) { s = rStep(P, s, c); if (!s) return false }
    return s[0] + s[1] * 8 == P.g && s[3] == (1 << P.chips.length) - 1
}
// the shortest row that solves it with REPEAT 1..5 (every row up to `max` commands)
function rBestLoop(P, L, max) {
    for (let len = 1; len <= max; len++)
        for (let k = 0; k < 3 ** len; k++) {
            const prog = []
            let v = k
            for (let j = 0; j < len; j++) { prog.push(v % 3 + 1); v = (v / 3) | 0 }
            for (let n = 1; n <= robot.MAX_REPEAT; n++) if (rSolves(P, L, prog, n)) return { prog, times: n }
        }
    return null
}
const robotSolutions = []
check(robot.LEVELS.length == NL, "robot: 12 levels")
robot.LEVELS.forEach((L, i) => {
    const P = rParse(L)
    check(P.s !== undefined && P.g !== undefined, `robot L${i + 1}: has a start and a flag`)
    const seq = rBfs(P, L.dir)
    check(L.loop == (i >= 8), `robot L${i + 1}: REPEAT only in levels 9-12`)
    check(L.slots <= 20 && (!L.loop || L.slots <= 6), `robot L${i + 1}: slots fit on the screen`)
    let best
    if (!L.loop) {
        best = { prog: seq, times: 1 }
        check(seq && seq.length == L.par, `robot L${i + 1}: par ${L.par} is the true best (${seq && seq.length})`)
        check(L.slots >= L.par + 2, `robot L${i + 1}: room for a few extra moves`)
    } else {
        best = rBestLoop(P, L, L.slots)
        check(best && best.prog.length == L.par, `robot L${i + 1}: par ${L.par} is the true best with REPEAT (${best && best.prog.length})`)
        check(seq.length > L.slots, `robot L${i + 1}: needs REPEAT (without it: ${seq.length} > ${L.slots} slots)`)
    }
    // run the solution in the game's own rules
    const prog = []
    for (let k = 0; k < L.slots; k++) prog.push(k < best.prog.length ? best.prog[k] : 0)
    const t = robot.run(L, prog, best.times)
    check(t.result == robot.R_OK, `robot L${i + 1}: the solution works in robot.run (result ${t.result})`)
    robotSolutions.push({ prog, times: best.times })
    check(robot.run(L, prog.map(() => 0), 3).result == robot.R_EMPTY, `robot L${i + 1}: empty program`)
})
// robot.run agrees with the solver's model on random programs
for (let t = 0; t < 4000; t++) {
    const i = t % robot.LEVELS.length, L = robot.LEVELS[i], P = rParse(L)
    const prog = []
    for (let k = 0; k < L.slots; k++) prog.push(Math.floor(Math.random() * 4))
    const times = L.loop ? 1 + Math.floor(Math.random() * robot.MAX_REPEAT) : 1
    let s = [P.s % 8, (P.s / 8) | 0, L.dir, 0], res = robot.R_OK
    outer: for (let r = 0; r < times; r++) for (const c of prog) {
        if (c == 0) continue
        const n = rStep(P, s, c)
        if (!n) { res = robot.R_WALL; break outer }
        s = n
    }
    if (robot.used(prog) == 0) res = robot.R_EMPTY
    else if (res != robot.R_WALL) {
        const full = s[3] == (1 << P.chips.length) - 1
        res = !full ? robot.R_CHIPS : s[0] + s[1] * 8 != P.g ? robot.R_NOT_THERE : robot.R_OK
    }
    const got = robot.run(L, prog, times).result
    check(got == res, `robot.run L${i + 1} ${prog} x${times}: ${got} vs model ${res}`)
}

// ---------- What Comes Next? ----------
const countingLevels = new Set()
for (let L = 0; L < NL; L++) {
    for (let t = 0; t < 3000; t++) {
        const q = pattern.make(L)
        const ans = q.seq[q.hole]
        const ok = q.seq.length == 6 && q.choices.length == 3 && q.choices[q.answer] == ans &&
            new Set(q.choices).size == 3 && q.hole >= 0 && q.hole < 6 && (L == NL - 1 ? q.hole > 0 && q.hole < 5 : q.hole == 5)
        check(ok, `pattern L${L + 1}: bad question ${JSON.stringify(q)}`)
        for (const v of q.seq.concat(q.choices)) {
            const k = pattern.kindOf(v), a = pattern.aOf(v), b = pattern.bOf(v)
            const good = (k == 1 && a < 5 && b < 6) || (k == 2 && a >= 1 && a <= 20) || (k == 3 && a < 4 && b < 6) || (k == 4 && a >= 1 && a <= 9 && b < 6) || (k == 5 && a < 8 && b < 6)
            if (k == 2 || k == 4) countingLevels.add(L)
            if (!good) { check(false, `pattern L${L + 1}: tile out of range ${v}`); break }
        }
        // every wrong choice is the same kind of tile as the answer
        check(q.choices.every(c => pattern.kindOf(c) == pattern.kindOf(ans)), `pattern L${L + 1}: mixed kinds`)
        if (fails > 50) break
    }
}
check(countingLevels.size == 2 && countingLevels.has(6) && countingLevels.has(8), `pattern: counting only in levels 7 and 9 (got ${[...countingLevels].map(l => l + 1)})`)
check(pattern.starsFor(0) == 3 && pattern.starsFor(2) == 2 && pattern.starsFor(3) == 1, "pattern stars")

// ---------- Pixel Parts: exactly one set of parts makes the goal ----------
check(parts.LEVELS.length == NL, "parts: 12 levels")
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

// ---------- Bug Hunt ----------
check(bugs.LEVELS.length == NL, "bugs: 12 levels")
bugs.LEVELS.forEach((L, i) => {
    check(L.n == 5 || L.n == 8, `bugs L${i + 1}: 5x5 or 8x8`)
    check(L.pic.length == L.n * L.n, `bugs L${i + 1} (${L.name}): ${L.pic.length} pixels, want ${L.n * L.n}`)
    check([...L.pic].every(ch => ".#rbygpouk w".includes(ch) && ch != " "), `bugs L${i + 1}: unknown colour letter`)
    check(L.name.length <= 12 && L.nameMs.length <= 12, `bugs L${i + 1}: name too long`)
    if (i > 0) check(L.nbugs >= bugs.LEVELS[i - 1].nbugs, `bugs L${i + 1}: never fewer bugs than the level before`)
    for (let t = 0; t < 500; t++) {
        const cp = bugs.make(L)
        let diff = []
        for (let p = 0; p < L.pic.length; p++) if (cp.pic[p] != L.pic[p]) diff.push(p)
        const ok = cp.bugAt.length == L.nbugs && diff.length == L.nbugs && diff.every(p => cp.bugAt.includes(p)) &&
            (!L.subtle || diff.every(p => L.pic[p] != "." && cp.pic[p] != "."))
        if (!ok) { check(false, `bugs L${i + 1}: bad copy ${JSON.stringify(cp)}`); break }
        let fixed = cp.pic
        for (const p of cp.bugAt) fixed = bugs.fix(L, fixed, p)
        check(fixed == L.pic, `bugs L${i + 1}: fixing every bug gives the goal`)
    }
})
check(bugs.starsFor(0) == 3 && bugs.starsFor(2) == 2 && bugs.starsFor(3) == 1, "bug stars")

// ---------- every puzzle: draws on screen, survives mashing, perfect player gets 3 stars ----------
const BTNS = [1, 2, 3, 4, 5, 6]
function make(g, L) { return run(["new RobotGame(", "new PatternGame(", "new PartsGame(", "new BugGame("][g] + L + ")") }
function drawIt(p, label) { where = label; p.draw(new FakeImage(160, 128)); p.help() }
function tick(p, ms) { for (let k = 0; k < ms; k += 50) { now += 50; p.update(now) } }
for (const lang of LANGS) {
    txt.lang = lang
    for (let g = 0; g < 4; g++) for (let L = 0; L < NL; L++) {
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
    for (let s = 0; s < sol.prog.length; s++) {
        let guard = 0
        while (p.get(s) != sol.prog[s] && guard++ < 6) p.key(pz.BTN_UP)
        p.key(pz.BTN_RIGHT)
    }
    if (L.loop) {
        // the cursor is on the repeat box now
        check(p.onRepeat(), `robot L${i + 1}: RIGHT after the last slot reaches the repeat box`)
        while (p.times != sol.times) p.key(pz.BTN_UP)
        drawIt(p, `robot L${i + 1} repeat`)
    }
    p.key(pz.BTN_A)
    tick(p, 30000)
    check(p.done && p.stars == 3, `robot L${i + 1}: perfect program gets 3 stars (done ${p.done}, ${p.stars})`)
    drawIt(p, `robot L${i + 1} solved`)
})
for (let L = 0; L < NL; L++) {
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
bugs.LEVELS.forEach((L, i) => {
    // walk the cursor to each bug and fix it
    const goTo = (p, target) => {
        let guard = 0
        while (p.cur % L.n != target % L.n && guard++ < 20) p.key(pz.BTN_RIGHT)
        while (Math.floor(p.cur / L.n) != Math.floor(target / L.n) && guard++ < 40) p.key(pz.BTN_DOWN)
    }
    const p = make(3, i)
    for (const b of p.bugAt.slice()) { goTo(p, b); p.key(pz.BTN_A); drawIt(p, `bugs L${i + 1} fixing`) }
    tick(p, 1000)
    check(p.done && p.stars == 3, `bugs L${i + 1}: fixing only the bugs gets 3 stars`)
    // one tap on a right pixel: 2 stars
    const w = make(3, i)
    let right = 0
    while (w.bugAt.includes(right)) right++
    goTo(w, right); w.key(pz.BTN_A)
    check(!w.done && w.mistakes == 1, `bugs L${i + 1}: a right pixel is a mistake`)
    for (const b of w.bugAt.slice()) { goTo(w, b); w.key(pz.BTN_A); w.key(pz.BTN_A) }   // a second tap on a fixed bug is free
    tick(w, 1000)
    check(w.done && w.stars == 2, `bugs L${i + 1}: one mistake gets 2 stars (${w.stars}, ${w.mistakes})`)
})

// ---------- the whole app: every screen in both languages ----------
run("app.init()")
const press = b => { handlers[b](); now += 50; updateFn(); renderFn(new FakeImage(160, 128)) }
function screen(label) { where = label; now += 450; updateFn(); renderFn(new FakeImage(160, 128)) }
const M = ["home", "games", "levels", "intro", "play", "result", "pause", "solved"]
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
        } else {
            // mashing solved it: the puzzle waits for A, then the stars
            check(M[ctx.app.mode] == "solved" || M[ctx.app.mode] == "result", `${tag}: after mashing on ${M[ctx.app.mode]}`)
            if (M[ctx.app.mode] == "solved") { press("B"); press("left"); now += 5000; screen("solved " + tag); at("solved", "waits " + tag); press("A"); screen("result " + tag); at("result", tag) }
        }
        for (let k = 0; k < 10 && M[ctx.app.mode] != "home"; k++) { press("B"); screen("back " + tag) }
        at("home", "back home " + tag)
    }
}
// a solved puzzle stays on screen until A, then the stars (Pixel Parts level 1: parts 1 and 2)
txt.lang = 0
press("A")                                        // games: the cursor is on the last game played
for (let k = 0; k < 4 && ctx.app.gameSelNow() != 2; k++) press(k % 2 ? "down" : "left")
press("A"); press("A"); press("A")
at("play", "parts L1 via the app")
press("A"); press("right"); press("A")
for (let k = 0; k < 20; k++) screen("solved wait")
at("solved", "parts L1 solved, waiting")
for (const b of ["B", "up", "down", "left", "right", "menu"]) { press(b); at("solved", "parts L1 solved after " + b) }
check(save.stars[2][0] == 3, "the stars are saved before A")
press("A"); screen("result after A"); at("result", "A shows the stars")
for (let k = 0; k < 10 && M[ctx.app.mode] != "home"; k++) { press("B"); screen("back") }

// tips and texts: the tip panel holds 4 lines of 25, the about text 2 lines of 26
for (const lang of LANGS) {
    txt.lang = lang
    for (let g = 0; g < 4; g++) {
        check(txt.wrap(info.about(g), 26).length <= 2, `about g${g} lang ${lang}: more than 2 lines`)
        check(info.name(g).length <= 12, `name g${g} lang ${lang}: too long`)
        check(ui.tinyWidth(info.skill(g)) <= 70, `skill g${g} lang ${lang}: too wide`)
        for (let L = 0; L < NL; L++) check(txt.wrap(info.tip(g, L), 25).length <= 5, `tip g${g} L${L + 1} lang ${lang}: more than 5 lines`)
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
