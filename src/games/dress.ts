// Get dressed: three rings spin. Tap when the color under the marker matches today's outfit.
// Outer ring = top, middle = bottoms, inner = shoes.

import { sfx, SCALE, buzz } from '../audio/synth'
import { fx } from '../render/fx'
import { CREAM, LATE, rand, type Mini, type MiniOpts } from './types'

const PALETTE = ['#ff94b8', '#6fe3d4', '#ffc46b', '#b9a3ff', '#7ee0a1']
const RADII = [0.8, 0.6, 0.4]
const MARK = -Math.PI / 2

interface Ring {
  colors: string[]
  angle: number
  speed: number
  locked: boolean
  pause: number
  shake: number
}

const shuffle = <T>(xs: T[]) => xs.map((x) => [Math.random(), x] as const).sort((a, b) => a[0] - b[0]).map((p) => p[1])

export function dress(o: MiniOpts): Mini {
  const segs = o.day >= 3 ? 5 : 4
  const outfit = shuffle(PALETTE).slice(0, 3)
  const base = (1.5 + o.day * 0.22) / (0.6 + 0.4 * o.ratio)
  const rings: Ring[] = RADII.map((_, i) => ({
    colors: shuffle([outfit[i], ...shuffle(PALETTE.filter((c) => c !== outfit[i])).slice(0, segs - 1)]),
    angle: rand(0, Math.PI * 2),
    speed: base * (i % 2 ? -1 : 1) * (1 + i * 0.12),
    locked: false,
    pause: 0,
    shake: 0,
  }))
  const seg = (Math.PI * 2) / segs
  const under = (r: Ring) => {
    const a = (((MARK - r.angle) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)
    return Math.floor(a / seg)
  }

  const m: Mini = {
    goal: 3,
    got: 0,
    progress: () => m.got / m.goal,
    update(dt) {
      for (const r of rings) {
        r.shake = Math.max(0, r.shake - dt * 3)
        if (r.locked) {
          // Settle the matched color right under the marker.
          const want = MARK - (r.colors.indexOf(outfit[rings.indexOf(r)]) + 0.5) * seg
          r.angle += Math.atan2(Math.sin(want - r.angle), Math.cos(want - r.angle)) * Math.min(1, dt * 10)
        } else if (r.pause > 0) r.pause -= dt
        else r.angle += r.speed * dt
      }
    },
    draw(g, px, time) {
      rings.forEach((r, i) => {
        const wob = r.shake ? Math.sin(time * 60) * r.shake * 0.03 : 0
        const active = !r.locked && rings.findIndex((x) => !x.locked) === i
        r.colors.forEach((c, k) => {
          const a0 = r.angle + k * seg + wob
          g.strokeStyle = c
          g.globalAlpha = r.locked ? (c === outfit[i] ? 1 : 0.12) : active ? 0.92 : 0.35
          g.lineWidth = (active ? 26 : 20) * px
          g.beginPath()
          g.arc(0, 0, RADII[i], a0 + 0.05, a0 + seg - 0.05)
          g.stroke()
        })
      })
      g.globalAlpha = 1
      // The marker at 12 o'clock.
      g.fillStyle = CREAM
      g.beginPath()
      g.moveTo(0, -0.93)
      g.lineTo(-0.045, -1.0)
      g.lineTo(0.045, -1.0)
      g.closePath()
      g.fill()
      g.strokeStyle = 'rgba(255,243,214,0.35)'
      g.lineWidth = 1.5 * px
      g.beginPath()
      g.moveTo(0, -0.92)
      g.lineTo(0, -0.28)
      g.stroke()
      // Today's outfit, in the middle: top, bottoms, shoes.
      outfit.forEach((c, i) => {
        g.fillStyle = c
        g.globalAlpha = rings[i].locked ? 1 : 0.85
        g.beginPath()
        g.roundRect(-0.1, -0.12 + i * 0.085, 0.2, 0.06, 0.03)
        g.fill()
      })
      g.globalAlpha = 1
    },
    down() {
      const r = rings.find((x) => !x.locked)
      if (!r) return
      const i = rings.indexOf(r)
      if (r.colors[under(r)] === outfit[i]) {
        r.locked = true
        m.got++
        sfx.marimba(SCALE[3 + i * 2], 0, 0.3)
        buzz(10)
        fx.burst(0, -RADII[i], outfit[i], 12, 0.7)
      } else {
        r.pause = 0.45
        r.shake = 1
        sfx.thud(0.15)
        fx.say(0, -RADII[i] - 0.06, '×', LATE)
      }
    },
    key(k, down) {
      if (down && k === ' ') m.down?.(0, 0)
    },
  }
  return m
}
