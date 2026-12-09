// Bathroom: hold to pull the toilet paper, let go when it reaches the scissors line.
// Too short and it rolls back, too long and it runs out of your hand.
// Some rounds the line drifts; a gold round has a wide line and counts double.

import { sfx, SCALE, buzz } from '../audio/synth'
import { fx } from '../render/fx'
import { dot, rrect } from '../render/shapes'
import { streak } from '../core/streak'
import { COLORS, GOLD, LATE, goalFor, goldChance, rand, view, type Mini, type MiniOpts } from './types'

const HALF = 0.24
const SHEET = 0.16
const PAPER = '#fbf4e6'

export function toilet(o: MiniOpts): Mini {
  let size = 0
  let holding = false
  let pulled = 0
  let base = 0
  let band = 0
  let drift = 0
  let gold = false
  let clock = 0
  let flash = 0
  let flashColor = PAPER
  let torn = { len: 0, t: 1 }
  const width0 = (0.07 - o.day * 0.005) * (0.8 + 0.2 * o.ratio) / o.spice
  const width = () => width0 * (gold ? 1.9 : 1)
  const grow = (0.5 + o.day * 0.05) * o.spice
  const top = () => view.top + 0.42
  const len = () => view.hh - 0.15 - top()
  const yOf = (s: number) => top() + s * len()

  function round() {
    base = rand(0.38, 0.82)
    gold = Math.random() < goldChance(o) * 2
    drift = !gold && Math.random() < 0.2 + o.day * 0.08 + (o.spice > 1 ? 0.2 : 0) ? rand(0.06, 0.1) : 0
  }
  round()

  function release() {
    if (!holding) return
    holding = false
    if (size < 0.05) return
    const at = yOf(band)
    if (Math.abs(size - band) <= width()) {
      m.got = Math.min(m.goal, m.got + (gold ? 2 : 1))
      streak.hit(0.45, at, gold)
      sfx.marimba(SCALE[4], 0, 0.26)
      sfx.marimba(SCALE[gold ? 8 : 6], 0.06, 0.2)
      sfx.chime(1568, 0.08, 0.06)
      buzz(10)
      fx.burst(0, at, gold ? GOLD : COLORS.toilet, gold ? 22 : 14, 0.9)
      flashColor = gold ? GOLD : COLORS.toilet
      torn = { len: size, t: 0 }
      size = 0
      round()
    } else {
      streak.miss()
      sfx.thud(0.14)
      fx.say(0.45, yOf(size), size < band ? '…' : '!', LATE)
      flashColor = LATE
    }
    flash = 1
  }
  // Lets the WebKit play-through let go at the right time with real touches.
  if (import.meta.env.DEV) Object.assign(window, { __peek: () => ({ size, band, w: width() }) })

  const m: Mini = {
    goal: goalFor(3, o),
    got: 0,
    progress: () => m.got / m.goal,
    update(dt) {
      clock += dt
      band = base + Math.sin(clock * 1.5) * drift
      flash = Math.max(0, flash - dt * 2.5)
      torn.t = Math.min(1, torn.t + dt * 1.4)
      const before = size
      if (holding) {
        size += grow * dt * (1 + size * 0.6)
        if (size > 1) {
          holding = false
          streak.miss()
          sfx.thud(0.16)
          flashColor = LATE
          flash = 1
        }
      } else size = Math.max(0, size - dt * 1.6)
      pulled += size - before
    },
    draw(g, px, time) {
      const T = top()
      const L = len()
      // The torn-off piece drops away.
      if (torn.t < 1) {
        g.globalAlpha = 1 - torn.t
        g.fillStyle = PAPER
        g.fillRect(-HALF, yOf(0) + torn.t * 0.8, HALF * 2, torn.len * L)
        g.globalAlpha = 1
      }
      // Scissors line: where to let go.
      const y0 = yOf(band - width())
      const y1 = yOf(band + width())
      const tone = gold ? '255,215,94' : '185,163,255'
      g.fillStyle = `rgba(${tone},${0.16 + Math.sin(time * 3) * 0.05})`
      g.fillRect(-0.6, y0, 1.2, y1 - y0)
      g.strokeStyle = flash > 0 ? flashColor : `rgba(${tone},0.8)`
      g.lineWidth = (flash > 0 ? 3 : 1.5) * px
      g.setLineDash([6 * px, 6 * px])
      for (const y of [y0, y1]) {
        g.beginPath()
        g.moveTo(-0.6, y)
        g.lineTo(0.6, y)
        g.stroke()
      }
      g.setLineDash([])
      const sy = (y0 + y1) / 2
      g.strokeStyle = gold ? GOLD : COLORS.toilet
      g.lineWidth = 3 * px
      g.beginPath()
      g.moveTo(0.6, sy)
      g.lineTo(0.78, sy - 0.05)
      g.moveTo(0.6, sy)
      g.lineTo(0.78, sy + 0.05)
      g.stroke()
      for (const d of [-1, 1]) {
        g.beginPath()
        g.arc(0.82, sy + d * 0.065, 0.035, 0, Math.PI * 2)
        g.stroke()
      }
      // The paper strip with its perforations.
      if (size > 0.005) {
        const inside = Math.abs(size - band) <= width()
        const bottom = yOf(size)
        g.fillStyle = PAPER
        g.fillRect(-HALF, T, HALF * 2, bottom - T)
        g.strokeStyle = 'rgba(120,100,160,0.35)'
        g.lineWidth = 1.2 * px
        g.setLineDash([3 * px, 3 * px])
        for (let y = T + SHEET - ((pulled * L) % SHEET); y < bottom; y += SHEET) {
          g.beginPath()
          g.moveTo(-HALF, y)
          g.lineTo(HALF, y)
          g.stroke()
        }
        g.setLineDash([])
        g.fillStyle = inside ? (gold ? GOLD : COLORS.toilet) : 'rgba(120,100,160,0.25)'
        g.fillRect(-HALF, bottom - 0.016, HALF * 2, 0.016)
      }
      // The roll on its holder, thinner with every pull.
      const r = 0.17 - m.got * 0.014
      g.strokeStyle = '#8f88a0'
      g.lineWidth = 6 * px
      g.lineCap = 'round'
      g.beginPath()
      g.moveTo(-0.46, T - r)
      g.lineTo(0.46, T - r)
      g.stroke()
      g.fillStyle = PAPER
      g.beginPath()
      rrect(g, -0.34, T - r * 2, 0.68, r * 2, r * 0.5)
      g.fill()
      g.strokeStyle = 'rgba(120,100,160,0.18)'
      g.lineWidth = 1.5 * px
      for (let i = 0; i < 3; i++) {
        const y = T - r * 2 + ((i / 3 + pulled * 2) % 1) * r * 2
        g.beginPath()
        g.moveTo(-0.31, y)
        g.lineTo(0.31, y)
        g.stroke()
      }
      dot(g, 0.34, T - r, r * 0.42, '#d9cdb8')
      dot(g, 0.34, T - r, r * 0.2, '#8f88a0')
    },
    down() {
      holding = true
    },
    up: release,
    key(k, down) {
      if (k !== ' ') return
      if (down) holding = true
      else release()
    },
  }
  return m
}
