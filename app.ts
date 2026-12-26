// ============================================================
//  Screens and flow:
//  HOME -> GAMES (4 puzzles) -> LEVELS (12 each) -> INTRO (tip)
//  -> PLAY -> SOLVED (the finished puzzle stays on screen until
//  A, so players can look at their answer) -> RESULT (stars)
//  -> next level
//  MENU pauses a level (resume, restart, quit).
//  Drawing: one persistent 160x128 canvas, redrawn only when
//  something changed (and on every blink).
// ============================================================

namespace app {
    const M_HOME = 0
    const M_GAMES = 1
    const M_LEVELS = 2
    const M_INTRO = 3
    const M_PLAY = 4
    const M_RESULT = 5
    const M_PAUSE = 6
    const M_SOLVED = 7

    export const VERSION = "0.2"

    let mode = M_HOME
    let canvas: Image = null
    let dirty = true
    let blinkPhase = 0
    let sel = 0                // selection on the current menu screen
    let gameSel = 0            // which puzzle game
    let level = 0
    let puzzle: Puzzle = null
    let resultStars = 0
    let resultBest = false
    let pauseSel = 0
    let ledShown = ""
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
        controller.menu.onEvent(ControllerButtonEvent.Pressed, onMenu)
        setMode(M_HOME)
    }

    function setMode(m: number) {
        mode = m
        dirty = true
        if (m == M_HOME || m == M_GAMES || m == M_LEVELS || m == M_INTRO) showLed(art.LED_THINK)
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

    // ---------- buttons ----------
    function onButton(b: number) {
        dirty = true
        if (mode == M_HOME) {
            if (b == pz.BTN_UP || b == pz.BTN_DOWN) { sel = 1 - sel; sfx.move() }
            else if (b == pz.BTN_A) {
                if (sel == 0) { sel = gameSel; sfx.select(); setMode(M_GAMES) }
                else {
                    txt.lang = 1 - txt.lang
                    save.saveLang()
                    sfx.select()
                }
            }
        } else if (mode == M_GAMES) {
            if (b == pz.BTN_LEFT || b == pz.BTN_RIGHT) { sel = sel ^ 1; sfx.move() }
            else if (b == pz.BTN_UP || b == pz.BTN_DOWN) { sel = sel ^ 2; sfx.move() }
            else if (b == pz.BTN_A) {
                gameSel = sel
                sel = save.nextLevel(save.stars[gameSel])
                sfx.select()
                setMode(M_LEVELS)
            } else if (b == pz.BTN_B) { sel = 0; sfx.back(); setMode(M_HOME) }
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
                showLed(resultStars == 3 ? art.LED_STAR : art.LED_SMILE)
                if (resultStars == 3) sfx.fanfare()
                else sfx.select()
                setMode(M_RESULT)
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
        } else if (mode == M_PAUSE) {
            if (b == pz.BTN_UP) { pauseSel = (pauseSel + 2) % 3; sfx.move() }
            else if (b == pz.BTN_DOWN) { pauseSel = (pauseSel + 1) % 3; sfx.move() }
            else if (b == pz.BTN_B) { sfx.back(); mode = M_PLAY }
            else if (b == pz.BTN_A) {
                sfx.select()
                if (pauseSel == 0) mode = M_PLAY
                else if (pauseSel == 1) startLevel()
                else { sel = level; setMode(M_LEVELS) }
            }
        }
    }

    function onMenu() {
        dirty = true
        if (mode == M_PLAY) { pauseSel = 0; sfx.back(); mode = M_PAUSE }
        else if (mode == M_PAUSE) { mode = M_PLAY }
    }

    /** the result menu has "next level" unless this was the last one */
    function resultItems(): number { return level < save.NLEVELS - 1 ? 3 : 2 }

    // ---------- every frame ----------
    function update() {
        const now = game.runtime()
        const ph = Math.idiv(now, 400) % 2
        if (ph != blinkPhase) { blinkPhase = ph; dirty = true }
        if (mode == M_PLAY && puzzle != null) {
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
        leds.update()
    }

    // ---------- drawing ----------
    function draw(t: Image) {
        if (dirty) {
            dirty = false
            const c = canvas
            c.fill(art.BG)
            if (mode == M_HOME) drawHome(c)
            else if (mode == M_GAMES) drawGames(c)
            else if (mode == M_LEVELS) drawLevels(c)
            else if (mode == M_INTRO) drawIntro(c)
            else if (mode == M_PLAY || mode == M_PAUSE || mode == M_SOLVED) {
                drawPlay(c)
                if (mode == M_PAUSE) drawPause(c)
                if (mode == M_SOLVED) drawSolved(c)
            } else if (mode == M_RESULT) drawResult(c)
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

    function drawHome(c: Image) {
        ui.panel(c, 4, 3, 152, 44, art.WHITE)
        c.drawTransparentImage(logo.IMG, 10, 5)
        c.print("THINK", 26, 51, art.ORANGE, ui.BIG)
        c.print(":LAB", 86, 51, art.WHITE, ui.BIG)
        ui.center(c, txt.T("Think like a computer!", "Berfikir seperti komputer!"), 69, art.SKY)
        menuItem(c, txt.T("Play", "Main"), 82, sel == 0)
        menuItem(c, txt.T("Language: English", "Bahasa: Melayu"), 95, sel == 1)
        ui.tinyCenter(c, "\u00A9 2026 Cytron Technologies Sdn Bhd.", 107, art.LIGHT)
        ui.tinyCenter(c, "All rights reserved.", 114, art.LIGHT)
        ui.tiny(c, "V" + VERSION, 141, 114, art.GREY)
        ui.help(c, txt.T("UP/DOWN: CHOOSE   A: OK", "ATAS/BAWAH: PILIH   A: OK"))
    }

    function starCount(c: Image, n: number, of: number, right: number, y: number, col: number) {
        const s = n + "/" + of
        const x = right - s.length * 6
        c.drawTransparentImage(art.STAR, x - 10, y)
        ui.print(c, s, x, y, col)
    }

    function drawGames(c: Image) {
        ui.header(c, txt.T("Choose a puzzle", "Pilih teka-teki"), "", art.PANEL)
        starCount(c, save.grandTotal(), save.NGAMES * save.NLEVELS * 3, 157, 2, art.YELLOW)
        for (let g = 0; g < save.NGAMES; g++) {
            const x = 4 + (g % 2) * 78
            const y = 16 + Math.idiv(g, 2) * 52
            const col = art.GAME_COLOURS[g]
            ui.panel(c, x, y, 74, 48, art.PANEL)
            c.fillRect(x, y, 74, 12, col)
            ui.centerAt(c, info.name(g), x + 37, y + 2, art.WHITE)
            gameIcon(c, g, x + 5, y + 15)
            starCount(c, save.total(save.stars[g]), save.NLEVELS * 3, x + 71, y + 20, art.WHITE)
            ui.tinyCenterAt(c, info.skill(g), x + 37, y + 40, col)
            if (g == sel) ui.frame(c, x - 2, y - 2, 78, 52, ui.blinkOn() ? art.YELLOW : art.WHITE)
        }
        ui.help(c, txt.T("D-PAD: CHOOSE   A: OK   B: BACK", "D-PAD: PILIH   A: OK   B: KEMBALI"))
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
            const y = 16 + Math.idiv(i, LV_COLS) * 24
            const open = save.unlocked(st, i)
            ui.panel(c, x, y, 34, 21, open ? art.PANEL : art.BLACK)
            const s = "" + (i + 1)
            c.print(s, x + 17 - s.length * 3, y + 2, open ? art.WHITE : art.GREY, ui.F)
            if (open) ui.stars(c, x + 5, y + 12, st[i])
            else c.drawTransparentImage(art.LOCK, x + 14, y + 12)
            if (i == sel) ui.frame(c, x - 2, y - 2, 38, 25, ui.blinkOn() ? art.YELLOW : art.WHITE)
        }
        ui.tinyCenter(c, info.skill(gameSel), 90, art.GAME_COLOURS[gameSel])
        ui.paraCenter(c, info.about(gameSel), 99, 26, art.LIGHT, 9)
        ui.help(c, txt.T("D-PAD: LEVEL   A: PLAY   B: BACK", "D-PAD: TAHAP   A: MAIN   B: KEMBALI"))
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
        ui.center(c, txt.T("A: START", "A: MULA"), 109, ui.blinkOn() ? art.YELLOW : art.WHITE)
        ui.help(c, txt.T("A: START   B: BACK", "A: MULA   B: KEMBALI"))
    }

    function drawPlay(c: Image) {
        ui.header(c, info.name(gameSel), levelTitle(), art.GAME_COLOURS[gameSel])
        puzzle.draw(c)
        puzzle.dirty = false
        ui.help(c, puzzle.help() + txt.T("  MENU:PAUSE", "  MENU:REHAT"))
    }

    /** the finished puzzle stays; a ribbon says how to go on */
    function drawSolved(c: Image) {
        c.fillRect(0, 106, 160, 14, art.GREEN)
        ui.center(c, txt.T("Solved! Press A", "Selesai! Tekan A"), 109, ui.blinkOn() ? art.WHITE : art.BLACK)
        ui.help(c, txt.T("A: SEE YOUR STARS", "A: LIHAT BINTANG"))
    }

    function drawPause(c: Image) {
        ui.panel(c, 26, 30, 108, 62, art.BLACK)
        ui.frame(c, 26, 30, 108, 62, art.WHITE)
        ui.center(c, txt.T("Paused", "Rehat"), 36, art.YELLOW)
        const items = [txt.T("Resume", "Sambung"), txt.T("Restart", "Mula semula"), txt.T("Quit level", "Keluar")]
        for (let i = 0; i < 3; i++) {
            const y = 52 + i * 13
            if (i == pauseSel) ui.panel(c, 32, y - 2, 96, 12, art.BLUE)
            ui.center(c, items[i], y, i == pauseSel ? art.WHITE : art.LIGHT)
        }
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
        for (let i = 0; i < items.length; i++) menuItem(c, items[i], 80 + i * 13, i == sel)
        ui.help(c, txt.T("UP/DOWN: CHOOSE   A: OK", "ATAS/BAWAH: PILIH   A: OK"))
    }
}
