// ============================================================
//  What every puzzle game screen has in common. app.ts sends it
//  the buttons, calls update() every frame and draw() when it
//  is dirty, and ends the level when `done` is set.
// ============================================================

namespace pz {
    export const BTN_A = 1
    export const BTN_B = 2
    export const BTN_UP = 3
    export const BTN_DOWN = 4
    export const BTN_LEFT = 5
    export const BTN_RIGHT = 6

    export const G_ROBOT = 0
    export const G_PATTERN = 1
    export const G_PARTS = 2
    export const G_BUGS = 3

    /** stars from how many moves were used, compared with the best possible */
    export function starsFor(used: number, best: number): number {
        if (used <= best) return 3
        if (used <= best + 2) return 2
        return 1
    }
}

class Puzzle {
    /** the level is solved */
    done: boolean
    /** 1-3 stars, valid when done */
    stars: number
    /** the screen needs drawing again */
    dirty: boolean
    /** a line of feedback under the puzzle */
    msg: string
    msgCol: number
    /** LED picture to show */
    led: string
    /** set by app.ts: the controls hint is shown in the message line instead of the message */
    hideMsg: boolean

    constructor() {
        this.done = false
        this.stars = 0
        this.dirty = true
        this.msg = ""
        this.msgCol = art.LIGHT
        this.led = art.LED_THINK
        this.hideMsg = false
    }

    key(b: number) { }
    update(now: number) { }
    draw(c: Image) { }
    /** controls, shown in the message line when there is no message (app.ts) */
    help(): string { return "" }

    say(m: string, col: number) {
        this.msg = m
        this.msgCol = col
        this.dirty = true
    }

    /** the message line at y (centred, wrapped to 2 lines) */
    drawMsg(c: Image, y: number) {
        if (this.msg.length > 0 && !this.hideMsg) ui.paraCenter(c, this.msg, y, 26, this.msgCol, 9)
    }
}
