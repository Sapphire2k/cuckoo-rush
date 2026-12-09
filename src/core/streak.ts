// Hits in a row build a streak. Each hit is worth more the longer it runs,
// and every 5 in a row bring Flow: for a few seconds the clock itself runs slower.

import { sfx, SCALE } from '../audio/synth'
import { fx } from '../render/fx'
import { FLOW, GOLD } from '../games/types'

export const FLOW_EVERY = 5
/** How fast the clock runs during Flow. */
const FLOW_RATE = 0.55

export const streak = {
  chain: 0,
  best: 0,
  flow: 0,
  flowMax: 1,
  /** Points earned since the game last asked. */
  pending: 0,
  /** Called when Flow starts. */
  onFlow: () => {},

  reset() {
    Object.assign(this, { chain: 0, best: 0, flow: 0, flowMax: 1, pending: 0 })
  },

  /** A clean hit at (x, y). Gold hits count double. */
  hit(x: number, y: number, gold = false) {
    const before = this.chain
    this.chain += gold ? 2 : 1
    this.best = Math.max(this.best, this.chain)
    this.pending += (gold ? 40 : 10) + 3 * Math.min(this.chain, 20)
    if (this.chain >= 3) fx.say(x, y - 0.14, `×${this.chain}`, gold ? GOLD : this.chain >= 10 ? FLOW : '#fff3d6')
    if (Math.floor(this.chain / FLOW_EVERY) > Math.floor(before / FLOW_EVERY)) this.give(3.5 + Math.min(3, this.chain / 10))
  },

  /** A miss ends the streak. */
  miss() {
    if (this.chain >= 3) sfx.thud(0.08)
    this.chain = 0
  },

  /** Start (or stretch) Flow for `s` seconds. */
  give(s: number) {
    this.flow = Math.max(this.flow, s)
    this.flowMax = this.flow
    sfx.chime(SCALE[7], 0, 0.1)
    sfx.chime(SCALE[9], 0.09, 0.08)
    this.onFlow()
  },

  update(dt: number) {
    this.flow = Math.max(0, this.flow - dt)
  },

  /** Multiplier on game minutes per real second. */
  get rate() {
    return this.flow > 0 ? FLOW_RATE : 1
  },

  drain() {
    const p = this.pending
    this.pending = 0
    return p
  },
}
