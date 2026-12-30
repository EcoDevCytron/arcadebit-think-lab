// ============================================================
//  Screens and flow:
//  HOME -> PLAYERS (3 slots) -> [AVATAR for a new player]
//  -> GAMES (4 puzzles) -> LEVELS (12 each) -> INTRO (tip)
//  -> PLAY -> SOLVED (the finished puzzle stays on screen until
//  A, so players can look at their answer) -> RESULT (stars)
//  -> next level. After level 12 of a game: DONE (all levels
//  finished), which ignores buttons for a moment, starts on
//  "Choose a puzzle" and needs A held to play level 12 again.
//  PLAYERS: RIGHT deletes a player (CONFIRM, "No" first).
//  The white MENU button opens the sound & screen panel
//  (volume, brightness) on every screen; during a level it also
//  pauses it and has Continue, Restart and Quit level.
//  Drawing: one persistent 160x128 canvas, redrawn only when
//  something changed (and on every blink). The real screen is
//  160x120, so nothing is drawn at y 120 or below: screens with
//  free bottom rows show their controls hint there, the home
//  screen (full) shows it as a strip after HINT_IDLE ms without
//  a key, and a level shows it in the message line.
// ============================================================

namespace app {
    const M_HOME = 0
    const M_GAMES = 1
    const M_LEVELS = 2
    const M_INTRO = 3
    const M_PLAY = 4
    const M_RESULT = 5
    const M_PLAYERS = 6
    const M_SOLVED = 7
    const M_AVATAR = 8
    const M_CONFIRM = 9
    const M_DONE = 10

    /** the "all levels done" screen ignores the buttons this long (ms) */
    export const DONE_WAIT = 1500
    /** hold A this long (ms) to play the last level again */
    export const HOLD_MS = 1000
    /** after this long without a key (ms) the home screen's controls strip pops up, and in a
     *  level the controls take the place of the message */
    export const HINT_IDLE = 6000

    export const VERSION = "0.3"

    let mode = M_HOME
    let modeAt = 0             // when this screen opened
    let canvas: Image = null
    let dirty = true
    let blinkPhase = 0
    let fxPhase = 0            // confetti on the DONE screen
    let sel = 0                // selection on the current menu screen
    let gameSel = 0            // which puzzle game
    let level = 0
    let puzzle: Puzzle = null
    let resultStars = 0
    let resultBest = false
    let ledShown = ""
    let newSlot = 0            // the slot a new player is being made in
    let confirmSel = 0         // 0 = No, 1 = Yes
    let holdFrom = -1          // DONE screen: when A went down on "Play again"
    let lastKeyAt = 0          // when a button was last pressed (for the controls hint)
    let allDone = false        // DONE screen: every level of every game is finished
    /** the sound & screen panel (white button) is open */
    export let panel = false
    let panelSel = 0
    const LV_COLS = 4          // the levels screen: 4 columns, 3 rows

    // ============================================================
    export function init() {
        canvas = image.create(160, 128)
        save.load()
        scene.setBackgroundColor(art.BG)
        scene.createRenderable(0, function (t: Image, cam: scene.Camera) { draw(t) })
        game.onUpdate(update)
        const route = function (btn: controller.Button, code: number) {
            btn.onEvent(ControllerButtonEvent.Pressed, function () { onButton(code) })
        }
        route(controller.A, pz.BTN_A)
        route(controller.B, pz.BTN_B)
        route(controller.up, pz.BTN_UP)
        route(controller.down, pz.BTN_DOWN)
        route(controller.left, pz.BTN_LEFT)
        route(controller.right, pz.BTN_RIGHT)
        // this handler replaces MakeCode's own system menu on the white button
        controller.menu.onEvent(ControllerButtonEvent.Pressed, onMenu)
        setMode(M_HOME)
    }

    function setMode(m: number) {
        mode = m
        modeAt = game.runtime()
        holdFrom = -1
        dirty = true
        if (m == M_HOME || m == M_PLAYERS || m == M_AVATAR || m == M_CONFIRM || m == M_GAMES || m == M_LEVELS || m == M_INTRO)
            showLed(art.LED_THINK)
    }

    function showLed(p: string) {
        if (p == ledShown) return
        ledShown = p
        leds.show(p)
    }

    function makePuzzle(g: number, L: number): Puzzle {
        if (g == pz.G_ROBOT) return new RobotGame(L)
        if (g == pz.G_PATTERN) return new PatternGame(L)
        if (g == pz.G_PARTS) return new PartsGame(L)
        return new BugGame(L)
    }

    function startLevel() {
        puzzle = makePuzzle(gameSel, level)
        setMode(M_PLAY)
    }

    /** the DONE screen is still ignoring the buttons */
    export function doneWaiting(): boolean {
        return mode == M_DONE && game.runtime() - modeAt < DONE_WAIT
    }

    // ---------- buttons ----------
    function onButton(b: number) {
        dirty = true
        lastKeyAt = game.runtime()
        if (panel) { panelKey(b); return }
        if (mode == M_HOME) {
            if (b == pz.BTN_UP || b == pz.BTN_DOWN) { sel = 1 - sel; sfx.move() }
            else if (b == pz.BTN_A) {
                if (sel == 0) { sel = save.slot; sfx.select(); setMode(M_PLAYERS) }
                else {
                    txt.lang = 1 - txt.lang
                    save.saveLang()
                    sfx.select()
                }
            }
        } else if (mode == M_PLAYERS) {
            const N = save.NSLOTS
            if (b == pz.BTN_UP) { sel = (sel + N - 1) % N; sfx.move() }
            else if (b == pz.BTN_DOWN) { sel = (sel + 1) % N; sfx.move() }
            else if (b == pz.BTN_B) { sel = 0; sfx.back(); setMode(M_HOME) }
            else if (b == pz.BTN_RIGHT && save.used(sel)) { confirmSel = 0; sfx.select(); setMode(M_CONFIRM) }
            else if (b == pz.BTN_A) {
                sfx.select()
                if (save.used(sel)) {
                    save.open(sel)
                    sel = gameSel
                    setMode(M_GAMES)
                } else {
                    newSlot = sel
                    sel = 0
                    setMode(M_AVATAR)
                }
            }
        } else if (mode == M_AVATAR) {
            const n = art.AVATARS.length
            if (b == pz.BTN_LEFT) { sel = (sel + n - 1) % n; sfx.move() }
            else if (b == pz.BTN_RIGHT) { sel = (sel + 1) % n; sfx.move() }
            else if (b == pz.BTN_UP || b == pz.BTN_DOWN) { sel = (sel + 3) % n; sfx.move() }
            else if (b == pz.BTN_B) { sel = newSlot; sfx.back(); setMode(M_PLAYERS) }
            else if (b == pz.BTN_A) {
                save.create(newSlot, sel)
                sfx.fanfare()
                gameSel = 0
                sel = 0
                setMode(M_GAMES)
            }
        } else if (mode == M_CONFIRM) {
            if (b == pz.BTN_LEFT || b == pz.BTN_RIGHT || b == pz.BTN_UP || b == pz.BTN_DOWN) { confirmSel = 1 - confirmSel; sfx.move() }
            else if (b == pz.BTN_B) { sfx.back(); setMode(M_PLAYERS) }
            else if (b == pz.BTN_A) {
                if (confirmSel == 1) {
                    save.erase(sel)
                    sfx.bad()
                } else sfx.back()
                setMode(M_PLAYERS)
            }
        } else if (mode == M_GAMES) {
            if (b == pz.BTN_LEFT || b == pz.BTN_RIGHT) { sel = sel ^ 1; sfx.move() }
            else if (b == pz.BTN_UP || b == pz.BTN_DOWN) { sel = sel ^ 2; sfx.move() }
            else if (b == pz.BTN_A) {
                gameSel = sel
                sel = save.nextLevel(save.stars[gameSel])
                sfx.select()
                setMode(M_LEVELS)
            } else if (b == pz.BTN_B) { sel = save.slot; sfx.back(); setMode(M_PLAYERS) }
        } else if (mode == M_LEVELS) {
            const N = save.NLEVELS
            if (b == pz.BTN_LEFT) { sel = (sel + N - 1) % N; sfx.move() }
            else if (b == pz.BTN_RIGHT) { sel = (sel + 1) % N; sfx.move() }
            else if (b == pz.BTN_UP) { sel = (sel + N - LV_COLS) % N; sfx.move() }
            else if (b == pz.BTN_DOWN) { sel = (sel + LV_COLS) % N; sfx.move() }
            else if (b == pz.BTN_A) {
                if (save.unlocked(save.stars[gameSel], sel)) {
                    level = sel
                    sfx.select()
                    setMode(M_INTRO)
                } else sfx.locked()
            } else if (b == pz.BTN_B) { sel = gameSel; sfx.back(); setMode(M_GAMES) }
        } else if (mode == M_INTRO) {
            if (b == pz.BTN_A) { sfx.select(); startLevel() }
            else if (b == pz.BTN_B) { sel = level; sfx.back(); setMode(M_LEVELS) }
        } else if (mode == M_PLAY) {
            puzzle.key(b)
        } else if (mode == M_SOLVED) {
            if (b == pz.BTN_A) {
                sel = 0
                if (level == save.NLEVELS - 1) {
                    // the last level of this game: the "all done" screen
                    allDone = save.allFinished()
                    showLed(art.LED_CUP)
                    sfx.fanfare()
                    setMode(M_DONE)
                } else {
                    showLed(resultStars == 3 ? art.LED_STAR : art.LED_SMILE)
                    if (resultStars == 3) sfx.fanfare()
                    else sfx.select()
                    setMode(M_RESULT)
                }
            }
        } else if (mode == M_RESULT) {
            const n = resultItems()
            if (b == pz.BTN_UP) { sel = (sel + n - 1) % n; sfx.move() }
            else if (b == pz.BTN_DOWN) { sel = (sel + 1) % n; sfx.move() }
            else if (b == pz.BTN_A) {
                const item = n == 3 ? sel : sel + 1
                sfx.select()
                if (item == 0) { level++; setMode(M_INTRO) }
                else if (item == 1) startLevel()
                else { sel = level; setMode(M_LEVELS) }
            } else if (b == pz.BTN_B) { sel = level; sfx.back(); setMode(M_LEVELS) }
        } else if (mode == M_DONE) {
            // nothing happens until the screen has been up for DONE_WAIT
            if (doneWaiting()) return
            holdFrom = -1
            if (b == pz.BTN_UP) { sel = (sel + 2) % 3; sfx.move() }
            else if (b == pz.BTN_DOWN) { sel = (sel + 1) % 3; sfx.move() }
            else if (b == pz.BTN_B) { sel = level; sfx.back(); setMode(M_LEVELS) }
            else if (b == pz.BTN_A) {
                if (sel == 0) { sel = gameSel; sfx.select(); setMode(M_GAMES) }
                else if (sel == 1) { sel = level; sfx.select(); setMode(M_LEVELS) }
                else { holdFrom = game.runtime(); sfx.tick() }     // "Play again": keep holding A
            }
        }
    }

    function onMenu() {
        dirty = true
        lastKeyAt = game.runtime()
        if (panel) closePanel()
        else {
            panel = true
            holdFrom = -1
            // during a level, A straight away means "Continue"
            panelSel = mode == M_PLAY ? 2 : 0
            sfx.select()
        }
    }

    // ---------- the sound & screen panel ----------
    function panelRows(): number { return mode == M_PLAY ? 5 : 2 }

    function closePanel() {
        panel = false
        save.saveOptions()
        sfx.back()
        dirty = true
        if (puzzle != null) puzzle.dirty = true
    }

    function panelKey(b: number) {
        const n = panelRows()
        if (b == pz.BTN_B) closePanel()
        else if (b == pz.BTN_UP) { panelSel = (panelSel + n - 1) % n; sfx.move() }
        else if (b == pz.BTN_DOWN) { panelSel = (panelSel + 1) % n; sfx.move() }
        else if (b == pz.BTN_LEFT || b == pz.BTN_RIGHT) {
            const d = b == pz.BTN_RIGHT ? 1 : -1
            if (panelSel == 0) save.setVolume(save.volume + d)
            else if (panelSel == 1) save.setBright(save.bright + d)
            sfx.move()                 // at the new volume
        } else if (b == pz.BTN_A) {
            if (panelSel == 2) closePanel()
            else if (panelSel == 3) { panel = false; save.saveOptions(); sfx.select(); startLevel() }
            else if (panelSel == 4) { panel = false; save.saveOptions(); sfx.back(); sel = level; setMode(M_LEVELS) }
        }
    }

    /** no button pressed for HINT_IDLE ms (and the panel is closed) */
    export function idle(): boolean {
        return !panel && game.runtime() - lastKeyAt >= HINT_IDLE
    }

    /** the result menu has "next level" unless this was the last one */
    function resultItems(): number { return level < save.NLEVELS - 1 ? 3 : 2 }

    // ---------- every frame ----------
    function update() {
        const now = game.runtime()
        const ph = Math.idiv(now, 400) % 2
        if (ph != blinkPhase) { blinkPhase = ph; dirty = true }
        // the panel pauses the level
        if (mode == M_PLAY && puzzle != null && !panel) {
            puzzle.update(now)
            showLed(puzzle.led)
            if (puzzle.dirty) dirty = true
            if (puzzle.done) {
                // save now; the stars are shown after A
                resultStars = puzzle.stars
                resultBest = save.record(gameSel, level, resultStars)
                showLed(art.LED_SMILE)
                setMode(M_SOLVED)
            }
        }
        if (mode == M_DONE) {
            const f = Math.idiv(now, 120)
            if (f != fxPhase) { fxPhase = f; dirty = true }
            if (holdFrom >= 0) {
                if (panel || !controller.A.isPressed()) { holdFrom = -1; dirty = true }
                else if (now - holdFrom >= HOLD_MS) { sfx.select(); startLevel() }
            }
        }
        leds.update()
    }

    // ---------- drawing ----------
    function draw(t: Image) {
        if (dirty) {
            dirty = false
            const c = canvas
            c.fill(art.BG)
            if (mode == M_HOME) drawHome(c)
            else if (mode == M_PLAYERS) drawPlayers(c)
            else if (mode == M_AVATAR) drawAvatar(c)
            else if (mode == M_CONFIRM) drawConfirm(c)
            else if (mode == M_GAMES) drawGames(c)
            else if (mode == M_LEVELS) drawLevels(c)
            else if (mode == M_INTRO) drawIntro(c)
            else if (mode == M_PLAY || mode == M_SOLVED) {
                drawPlay(c)
                if (mode == M_SOLVED) drawSolved(c)
            } else if (mode == M_RESULT) drawResult(c)
            else if (mode == M_DONE) drawDone(c)
            if (panel) drawPanel(c)
        }
        t.drawImage(canvas, 0, 0)
    }

    function menuItem(c: Image, s: string, y: number, on: boolean) {
        if (on) {
            ui.panel(c, 22, y - 2, 116, 12, art.BLUE)
            ui.print(c, ">", 26, y, art.YELLOW)
        }
        ui.center(c, s, y, on ? art.WHITE : art.LIGHT)
    }

    function playerName(s: number): string {
        return txt.T("Player ", "Pemain ") + (s + 1)
    }

    function drawHome(c: Image) {
        ui.panel(c, 4, 3, 152, 44, art.WHITE)
        c.drawTransparentImage(logo.IMG, 10, 5)
        c.print("THINK", 26, 51, art.ORANGE, ui.BIG)
        c.print(":LAB", 86, 51, art.WHITE, ui.BIG)
        ui.center(c, txt.T("Think like a computer!", "Berfikir seperti komputer!"), 67, art.SKY)
        menuItem(c, txt.T("Play", "Main"), 78, sel == 0)
        menuItem(c, txt.T("Language: English", "Bahasa Malaysia"), 90, sel == 1)
        ui.tinyCenter(c, txt.T("WHITE BUTTON: VOLUME, BRIGHTNESS", "BUTANG PUTIH: BUNYI, KECERAHAN"), 101, art.SKY)
        ui.tinyCenter(c, "\u00A9 2026 Cytron Technologies Sdn Bhd.", 108, art.LIGHT)
        ui.tinyCenter(c, "All rights reserved.", 114, art.LIGHT)
        ui.tiny(c, "V" + VERSION, 141, 114, art.GREY)
        // the screen is full: the controls pop up over the copyright lines when nobody presses a key
        if (idle()) ui.hintStrip(c, txt.T("UP/DOWN: CHOOSE   A: OK", "ATAS/BAWAH: PILIH   A: OK"))
    }

    function drawPlayers(c: Image) {
        ui.header(c, txt.T("Who is playing?", "Siapa yang main?"), "", art.PANEL)
        for (let s = 0; s < save.NSLOTS; s++) {
            const y = 15 + s * 30
            const on = s == sel
            ui.panel(c, 6, y, 148, 27, on ? art.BLUE : art.PANEL)
            if (save.used(s)) {
                c.drawTransparentImage(art.bot(art.AVATARS[save.colour(s)]), 11, y + 5)
                ui.print(c, playerName(s), 34, y + 4, art.WHITE)
                const all = save.loadStars(s)
                let t = 0
                for (let g = 0; g < save.NGAMES; g++) t += save.total(all[g])
                c.drawTransparentImage(art.STAR, 34, y + 16)
                ui.print(c, t + "/" + (save.NGAMES * save.NLEVELS * 3), 44, y + 15, art.YELLOW)
                // one bar per game: how many of its 12 levels have a star
                for (let g = 0; g < save.NGAMES; g++) {
                    let n = 0
                    for (let L = 0; L < save.NLEVELS; L++) if (all[g][L] > 0) n++
                    const bx = 96 + g * 14
                    c.fillRect(bx, y + 17, 12, 5, art.BG)
                    if (n > 0) c.fillRect(bx, y + 17, n, 5, art.GAME_COLOURS[g])
                }
            } else {
                ui.print(c, txt.T("+ New player", "+ Pemain baru"), 34, y + 10, on ? art.WHITE : art.LIGHT)
            }
            if (on) ui.frame(c, 4, y - 2, 152, 31, ui.blinkOn() ? art.YELLOW : art.WHITE)
        }
        const hint = save.used(sel)
            ? txt.T("A: PLAY   B: BACK   RIGHT: DELETE", "A: MAIN   B: KEMBALI   KANAN: PADAM")
            : txt.T("A: NEW PLAYER   B: BACK", "A: PEMAIN BARU   B: KEMBALI")
        ui.hint(c, hint, 109)
    }

    function drawAvatar(c: Image) {
        ui.header(c, txt.T("Pick your robot", "Pilih robot kamu"), playerName(newSlot), art.PANEL)
        for (let i = 0; i < art.AVATARS.length; i++) {
            const x = 22 + (i % 3) * 42
            const y = 17 + Math.idiv(i, 3) * 40
            if (i == sel) ui.panel(c, x - 2, y - 2, 38, 38, ui.blinkOn() ? art.YELLOW : art.WHITE)
            ui.panel(c, x, y, 34, 34, art.PANEL)
            c.drawTransparentImage(art.bot(art.AVATARS[i]).doubled(), x + 1, y + 1)
        }
        ui.center(c, txt.T("This is you!", "Ini kamu!"), 97, art.WHITE)
        ui.hint(c, txt.T("D-PAD: CHOOSE   A: OK   B: BACK", "D-PAD: PILIH   A: OK   B: KEMBALI"), 109)
    }

    function drawConfirm(c: Image) {
        ui.header(c, txt.T("Who is playing?", "Siapa yang main?"), "", art.PANEL)
        ui.panel(c, 8, 18, 144, 84, art.PANEL)
        c.drawTransparentImage(art.bot(art.AVATARS[save.colour(sel)]), 72, 22)
        ui.paraCenter(c, txt.T("Delete ", "Padam ") + playerName(sel) + txt.T(" and all their stars?", " dan semua bintangnya?"), 44, 22, art.WHITE, 10)
        ui.panel(c, 26, 78, 46, 16, confirmSel == 0 ? art.BLUE : art.BG)
        ui.panel(c, 88, 78, 46, 16, confirmSel == 1 ? art.RED : art.BG)
        if (confirmSel == 0) ui.frame(c, 24, 76, 50, 20, art.WHITE)
        else ui.frame(c, 86, 76, 50, 20, art.WHITE)
        ui.centerAt(c, txt.T("No", "Tidak"), 49, 82, art.WHITE)
        ui.centerAt(c, txt.T("Yes", "Ya"), 111, 82, art.WHITE)
        ui.hint(c, txt.T("LEFT/RIGHT: CHOOSE   A: OK", "KIRI/KANAN: PILIH   A: OK"), 109)
    }

    function starCount(c: Image, n: number, of: number, right: number, y: number, col: number) {
        const s = n + "/" + of
        const x = right - s.length * 6
        c.drawTransparentImage(art.STAR, x - 10, y)
        ui.print(c, s, x, y, col)
    }

    function drawGames(c: Image) {
        ui.header(c, playerName(save.slot), "", art.PANEL)
        starCount(c, save.grandTotal(), save.NGAMES * save.NLEVELS * 3, 157, 2, art.YELLOW)
        for (let g = 0; g < save.NGAMES; g++) {
            const x = 4 + (g % 2) * 78
            const y = 14 + Math.idiv(g, 2) * 49
            const col = art.GAME_COLOURS[g]
            ui.panel(c, x, y, 74, 46, art.PANEL)
            c.fillRect(x, y, 74, 12, col)
            ui.centerAt(c, info.name(g), x + 37, y + 2, art.WHITE)
            gameIcon(c, g, x + 5, y + 15)
            starCount(c, save.total(save.stars[g]), save.NLEVELS * 3, x + 71, y + 20, art.WHITE)
            if (save.finished(save.stars[g])) c.drawTransparentImage(art.CUP_SMALL, x + 61, y + 30)
            ui.tinyCenterAt(c, info.skill(g), x + 37, y + 40, col)
            if (g == sel) ui.frame(c, x - 2, y - 2, 78, 50, ui.blinkOn() ? art.YELLOW : art.WHITE)
        }
        ui.hint(c, txt.T("D-PAD: CHOOSE   A: OK   B: BACK", "D-PAD: PILIH   A: OK   B: KEMBALI"), ui.HINT_Y)
    }

    /** a 22x22 picture for each game */
    function gameIcon(c: Image, g: number, x: number, y: number) {
        c.fillRect(x, y, 22, 22, art.DBLUE)
        if (g == pz.G_ROBOT) {
            ui.panel(c, x + 2, y + 11, 9, 9, art.BLUE)
            ui.arrow(c, x + 6, y + 15, 1, 3, art.YELLOW)
            c.drawLine(x + 15, y + 3, x + 15, y + 12, art.WHITE)
            c.fillRect(x + 16, y + 3, 5, 4, art.RED)
            for (let i = 0; i < 3; i++) c.setPixel(x + 12 + i * 2, y + 15, art.LIGHT)
        } else if (g == pz.G_PATTERN) {
            c.fillCircle(x + 4, y + 6, 3, art.RED)
            c.fillRect(x + 9, y + 3, 6, 6, art.BLUE)
            c.fillCircle(x + 18, y + 6, 3, art.RED)
            c.fillRect(x + 2, y + 13, 6, 6, art.BLUE)
            ui.frame(c, x + 11, y + 12, 9, 9, art.YELLOW)
            c.print("?", x + 13, y + 13, art.YELLOW, ui.F)
        } else if (g == pz.G_PARTS) {
            ui.ledGrid(c, x + 1, y + 1, art.LED_HEART_SMALL, 3, 4, art.GREEN, art.PANEL)
        } else {
            // a pixel picture with one wrong pixel, and the bug that made it
            const pic = "..##." + ".####" + "#####" + ".###." + "..#.."
            for (let p = 0; p < 25; p++)
                c.fillRect(x + 1 + (p % 5) * 4, y + 1 + Math.idiv(p, 5) * 4, 3, 3, pic.charAt(p) == "#" ? art.PINK : art.PANEL)
            c.fillRect(x + 1 + 1 * 4, y + 1 + 3 * 4, 3, 3, art.RED)
            ui.frame(c, x + 4, y + 12, 5, 5, art.YELLOW)
            bh.bugIcon(c, x + 14, y + 16, art.RED)
        }
    }

    function drawLevels(c: Image) {
        const st = save.stars[gameSel]
        ui.header(c, info.name(gameSel), "", art.GAME_COLOURS[gameSel])
        starCount(c, save.total(st), save.NLEVELS * 3, 157, 2, art.WHITE)
        for (let i = 0; i < save.NLEVELS; i++) {
            const x = 6 + (i % LV_COLS) * 38
            const y = 15 + Math.idiv(i, LV_COLS) * 23
            const open = save.unlocked(st, i)
            ui.panel(c, x, y, 34, 21, open ? art.PANEL : art.BLACK)
            const s = "" + (i + 1)
            c.print(s, x + 17 - s.length * 3, y + 2, open ? art.WHITE : art.GREY, ui.F)
            if (open) ui.stars(c, x + 5, y + 12, st[i])
            else c.drawTransparentImage(art.LOCK, x + 14, y + 12)
            if (i == sel) ui.frame(c, x - 2, y - 2, 38, 25, ui.blinkOn() ? art.YELLOW : art.WHITE)
        }
        ui.tinyCenter(c, info.skill(gameSel), 86, art.GAME_COLOURS[gameSel])
        ui.paraCenter(c, info.about(gameSel), 93, 26, art.LIGHT, 9)
        ui.hint(c, txt.T("D-PAD: LEVEL   A: PLAY   B: BACK", "D-PAD: TAHAP   A: MAIN   B: KEMBALI"), ui.HINT_Y)
    }

    function levelTitle(): string {
        return txt.T("Level ", "Tahap ") + (level + 1)
    }

    function drawIntro(c: Image) {
        ui.header(c, info.name(gameSel), "", art.GAME_COLOURS[gameSel])
        ui.centerBig(c, levelTitle(), 20, art.YELLOW)
        ui.tinyCenter(c, info.skill(gameSel), 40, art.GAME_COLOURS[gameSel])
        ui.panel(c, 4, 49, 152, 56, art.PANEL)
        ui.paraCenter(c, info.tip(gameSel, level), 53, 25, art.WHITE, 10)
        // "A: START" blinks, "B: BACK" sits quietly after it, the pair centred
        const go = txt.T("A: START", "A: MULA")
        const back = txt.T("B: BACK", "B: KEMBALI")
        const x = 80 - (go.length + 3 + back.length) * 3
        ui.print(c, go, x, 109, ui.blinkOn() ? art.YELLOW : art.WHITE)
        ui.print(c, back, x + (go.length + 3) * 6, 109, art.LIGHT)
    }

    function drawPlay(c: Image) {
        ui.header(c, info.name(gameSel), levelTitle(), art.GAME_COLOURS[gameSel])
        // the controls sit in the message line: always when there is no message, and in place
        // of the message when no button has been pressed for a while
        puzzle.hideMsg = puzzle.msg.length > 0 && idle()
        puzzle.draw(c)
        puzzle.dirty = false
        // (not under the pause panel, which has its own hint)
        if (!panel && (puzzle.msg.length == 0 || puzzle.hideMsg)) {
            const h = puzzle.help()
            // long hints (Bahasa Malaysia) get one space before MENU so they stay inside 156 px
            ui.hint(c, h + (ui.tinyWidth(h) > 108 ? " " : "  ") + txt.T("MENU:PAUSE", "MENU:REHAT"), ui.HINT_Y)
        }
    }

    /** the finished puzzle stays; a ribbon says how to go on */
    function drawSolved(c: Image) {
        c.fillRect(0, 106, 160, 14, art.GREEN)
        ui.center(c, txt.T("Solved! Press A", "Selesai! Tekan A"), 109, ui.blinkOn() ? art.WHITE : art.BLACK)
    }

    /** sound & screen (and, during a level, pause) panel over the screen */
    function drawPanel(c: Image) {
        const play = mode == M_PLAY
        const n = panelRows()
        const x = 14, w = 132
        const h = 14 + n * 15 + 12
        const y = play ? 12 : 30
        c.fillRect(x + 2, y + 2, w, h, art.BLACK)
        ui.panel(c, x, y, w, h, art.PANEL)
        ui.frame(c, x, y, w, h, art.WHITE)
        c.fillRect(x + 1, y + 1, w - 2, 11, art.BLUE)
        ui.print(c, play ? txt.T("Paused", "Rehat") : txt.T("Sound & screen", "Bunyi & skrin"), x + 4, y + 3, art.WHITE)
        const labels = [txt.T("Volume", "Bunyi"), txt.T("Brightness", "Kecerahan"),
            txt.T("Continue", "Sambung"), txt.T("Restart level", "Mula semula"), txt.T("Quit level", "Keluar tahap")]
        for (let i = 0; i < n; i++) {
            const yy = y + 16 + i * 15
            const on = i == panelSel
            if (on) ui.panel(c, x + 3, yy - 3, w - 6, 14, art.BLUE)
            if (i < 2) {
                c.drawTransparentImage(i == 0 ? art.ICON_VOL : art.ICON_SUN, x + 6, yy - 1)
                ui.print(c, labels[i], x + 18, yy, on ? art.WHITE : art.LIGHT)
                const v = i == 0 ? save.volume : save.bright
                for (let k = 0; k < 10; k++)
                    c.fillRect(x + w - 46 + k * 4, yy + 8 - k, 3, k + 2, k < v ? art.YELLOW : art.BG)
            } else {
                if (on) ui.print(c, ">", x + 6, yy, art.YELLOW)
                ui.centerAt(c, labels[i], x + 66, yy, on ? art.WHITE : art.LIGHT)
            }
        }
        ui.tinyCenterAt(c, play ? txt.T("LEFT/RIGHT: CHANGE   B: CONTINUE", "KIRI/KANAN: UBAH   B: SAMBUNG")
            : txt.T("LEFT/RIGHT: CHANGE   B: CLOSE", "KIRI/KANAN: UBAH   B: TUTUP"), x + 66, y + h - 9, art.LIGHT)
    }

    function drawResult(c: Image) {
        ui.header(c, info.name(gameSel), levelTitle(), art.GAME_COLOURS[gameSel])
        ui.center(c, txt.T("Puzzle solved!", "Teka-teki selesai!"), 18, art.GREEN)
        ui.bigStars(c, 30, resultStars)
        if (resultBest && ui.blinkOn()) ui.center(c, txt.T("NEW BEST!", "REKOD BAHARU!"), 64, art.YELLOW)
        else if (resultStars < 3) ui.center(c, txt.T("Fewer tries = more stars!", "Lagi cekap, lagi bintang!"), 64, art.LIGHT)
        const n = resultItems()
        const items: string[] = []
        if (n == 3) items.push(txt.T("Next level", "Tahap seterusnya"))
        items.push(txt.T("Play again", "Main semula"))
        items.push(txt.T("Choose a level", "Pilih tahap"))
        for (let i = 0; i < items.length; i++) menuItem(c, items[i], 77 + i * 12, i == sel)
        ui.hint(c, txt.T("UP/DOWN: CHOOSE   A: OK", "ATAS/BAWAH: PILIH   A: OK"), ui.HINT_Y)
    }

    /** after the last level of a game: a celebration, then a safe menu */
    function drawDone(c: Image) {
        const now = game.runtime()
        ui.header(c, info.name(gameSel), levelTitle(), art.GAME_COLOURS[gameSel])
        // confetti falling over the top half
        const cols = [art.YELLOW, art.PINK, art.GREEN, art.SKY, art.ORANGE, art.WHITE]
        for (let i = 0; i < 36; i++) {
            const cx = (i * 37 + 11) % 156 + 2
            const cy = 13 + (i * 23 + fxPhase * (1 + i % 3)) % 50
            c.fillRect(cx, cy, 2, 2, cols[i % cols.length])
        }
        c.drawTransparentImage(art.CUP, 4, 15)
        c.drawTransparentImage(art.CUP, 140, 15)
        ui.centerBig(c, allDone ? txt.T("CHAMPION!", "JUARA!") : txt.T("ALL DONE!", "SYABAS!"), 16, ui.blinkOn() ? art.YELLOW : art.WHITE)
        const msg = allDone
            ? txt.T("You solved all 48 THINK:LAB puzzles!", "Kamu selesaikan semua 48 teka-teki THINK:LAB!")
            : txt.T("You finished all 12 levels of ", "Kamu tamatkan semua 12 tahap ") + info.name(gameSel) + "!"
        ui.panel(c, 8, 34, 144, 21, art.PANEL)
        ui.paraCenter(c, msg, 36, 23, art.WHITE, 9)
        ui.stars(c, 38, 58, resultStars)
        if (allDone) starCount(c, save.grandTotal(), save.NGAMES * save.NLEVELS * 3, 124, 58, art.YELLOW)
        else starCount(c, save.total(save.stars[gameSel]), save.NLEVELS * 3, 124, 58, art.YELLOW)

        const wait = doneWaiting()
        const items = [txt.T("Choose a puzzle", "Pilih teka-teki"), txt.T("Choose a level", "Pilih tahap"),
            txt.T("Play again: hold A", "Main lagi: tahan A")]
        for (let i = 0; i < 3; i++) {
            const y = 70 + i * 12
            if (wait) ui.center(c, items[i], y, art.GREY)
            else {
                menuItem(c, items[i], y, i == sel)
                if (i == 2 && i == sel && holdFrom >= 0) {
                    // the hold bar fills up under the words
                    const w = Math.min(112, Math.idiv((now - holdFrom) * 112, HOLD_MS))
                    c.fillRect(24, y + 9, w, 2, art.GREEN)
                }
            }
        }
        let hint = ""
        if (!wait) hint = sel == 2
            ? txt.T("HOLD A TO PLAY LEVEL 12 AGAIN", "TAHAN A UNTUK MAIN TAHAP 12 LAGI")
            : txt.T("UP/DOWN: CHOOSE   A: OK", "ATAS/BAWAH: PILIH   A: OK")
        if (hint.length > 0) ui.hint(c, hint, 109)
    }
}
