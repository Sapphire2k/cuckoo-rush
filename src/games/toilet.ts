// Bathroom: hold to pull the toilet paper, let go when it reaches the scissors line.
// Too short and it rolls back, too long and it runs out of your hand.

import { sfx, SCALE, buzz } from '../audio/synth'
import { fx } from '../render/fx'
import { dot, rrect } from '../render/shapes'
import { COLORS, CREAM, LATE, goalFor, rand, type Mini, type MiniOpts } from './types'

const TOP = -0.42
const LEN = 1.2
const HALF = 0.15
const SHEET = 0.13
const PAPER = '#fbf4e6'

export function toilet(o: MiniOpts): Mini {
  let size = 0
  let holding = false
  let pulled = 0
  let band = rand(0.45, 0.78)
  let flash = 0
  let flashColor = CREAM
  let torn = { len: 0, t: 1 }
  const width = (0.075 - o.day * 0.006) * (0.8 + 0.2 * o.ratio)
  const grow = 0.62 + o.day * 0.06
  const yOf = (s: number) => TOP + s * LEN

  function release() {
    if (!holding) return
    holding = false
    if (size < 0.06) return
    if (Math.abs(size - band) <= width) {
      m.got++
      sfx.marimba(SCALE[4], 0, 0.26)
      sfx.marimba(SCALE[6], 0.06, 0.2)
      sfx.chime(1568, 0.08, 0.06)
      buzz(10)
      fx.burst(0.3, yOf(band), COLORS.toilet, 14, 0.8)
      fx.say(0.4, yOf(band) - 0.08, '✓', COLORS.toilet)
      flashColor = COLORS.toilet
      torn = { len: size, t: 0 }
      size = 0
      band = rand(0.4, 0.8)
    } else {
      sfx.thud(0.14)
      fx.say(0.4, yOf(size), size < band ? '…' : '!', LATE)
      flashColor = LATE
    }
    flash = 1
  }

  const m: Mini = {
    goal: goalFor(3, o),
    got: 0,
    progress: () => m.got / m.goal,
    update(dt) {
      flash = Math.max(0, flash - dt * 2.5)
      torn.t = Math.min(1, torn.t + dt * 1.6)
      const before = size
      if (holding) {
        size += grow * dt * (1 + size * 0.6)
        if (size > 1) {
          holding = false
          sfx.thud(0.16)
          flashColor = LATE
          flash = 1
        }
      } else size = Math.max(0, size - dt * 1.6)
      pulled += size - before
    },
    draw(g, px, time) {
      // Bathroom tiles, very faint.
      g.save()
      g.beginPath()
      g.arc(0, 0, 0.92, 0, Math.PI * 2)
      g.clip()
      g.strokeStyle = 'rgba(185,163,255,0.07)'
      g.lineWidth = 1.5 * px
      for (let v = -0.9; v <= 0.9; v += 0.225) {
        g.beginPath()
        g.moveTo(v, -1)
        g.lineTo(v, 1)
        g.moveTo(-1, v)
        g.lineTo(1, v)
        g.stroke()
      }
      // The torn-off piece drops away.
      if (torn.t < 1) {
        g.globalAlpha = 1 - torn.t
        g.fillStyle = PAPER
        g.fillRect(-HALF, yOf(0) + torn.t * 0.6, HALF * 2, torn.len * LEN)
        g.globalAlpha = 1
      }
      g.restore()
      // Scissors line: where to let go.
      const y0 = yOf(band - width)
      const y1 = yOf(band + width)
      const pulse = 0.14 + Math.sin(time * 3) * 0.04
      g.fillStyle = `rgba(185,163,255,${pulse})`
      g.fillRect(-0.34, y0, 0.68, y1 - y0)
      g.strokeStyle = flash > 0 ? flashColor : 'rgba(185,163,255,0.75)'
      g.lineWidth = (flash > 0 ? 3 : 1.5) * px
      g.setLineDash([5 * px, 5 * px])
      for (const y of [y0, y1]) {
        g.beginPath()
        g.moveTo(-0.34, y)
        g.lineTo(0.34, y)
        g.stroke()
      }
      g.setLineDash([])
      // Scissors pointing at the line.
      const sy = (y0 + y1) / 2
      g.strokeStyle = COLORS.toilet
      g.lineWidth = 2.5 * px
      g.beginPath()
      g.moveTo(0.38, sy)
      g.lineTo(0.5, sy - 0.035)
      g.moveTo(0.38, sy)
      g.lineTo(0.5, sy + 0.035)
      g.stroke()
      for (const d of [-1, 1]) {
        g.beginPath()
        g.arc(0.53, sy + d * 0.045, 0.025, 0, Math.PI * 2)
        g.stroke()
      }
      // The paper strip with its perforations.
      if (size > 0.005) {
        const inside = Math.abs(size - band) <= width
        const bottom = yOf(size)
        g.fillStyle = PAPER
        g.fillRect(-HALF, TOP, HALF * 2, bottom - TOP)
        g.strokeStyle = 'rgba(120,100,160,0.35)'
        g.lineWidth = 1.2 * px
        g.setLineDash([3 * px, 3 * px])
        for (let y = TOP + SHEET - (pulled * LEN) % SHEET; y < bottom; y += SHEET) {
          g.beginPath()
          g.moveTo(-HALF, y)
          g.lineTo(HALF, y)
          g.stroke()
        }
        g.setLineDash([])
        g.fillStyle = inside ? COLORS.toilet : 'rgba(120,100,160,0.25)'
        g.fillRect(-HALF, bottom - 0.012, HALF * 2, 0.012)
      }
      // The roll on its holder, thinner with every pull.
      const r = 0.12 - m.got * 0.012
      g.strokeStyle = '#8f88a0'
      g.lineWidth = 5 * px
      g.lineCap = 'round'
      g.beginPath()
      g.moveTo(-0.3, TOP - r)
      g.lineTo(0.3, TOP - r)
      g.stroke()
      g.fillStyle = PAPER
      g.beginPath()
      rrect(g, -0.22, TOP - r * 2, 0.44, r * 2, r * 0.5)
      g.fill()
      g.strokeStyle = 'rgba(120,100,160,0.18)'
      g.lineWidth = 1.5 * px
      for (let i = 0; i < 3; i++) {
        const y = TOP - r * 2 + ((i / 3 + pulled * 2) % 1) * r * 2
        g.beginPath()
        g.moveTo(-0.2, y)
        g.lineTo(0.2, y)
        g.stroke()
      }
      dot(g, 0.22, TOP - r, r * 0.42, '#d9cdb8')
      dot(g, 0.22, TOP - r, r * 0.2, '#8f88a0')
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
