// Breakfast: crumbs drift out from the middle. Turn the bowl around the rim to catch them.

import { sfx, SCALE, buzz } from '../audio/synth'
import { fx } from '../render/fx'
import { COLORS, goalFor, rand, type Mini, type MiniOpts } from './types'

interface Crumb {
  a: number
  r: number
  v: number
  shape: number
  spin: number
}

const RIM = 0.84
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a))

export function breakfast(o: MiniOpts): Mini {
  const crumbs: Crumb[] = []
  let clock = 0
  let next = 0.3
  let bowl = Math.PI / 2
  let target = bowl
  let caught = 0
  const half = 0.42 - o.day * 0.03
  const every = 0.85 - o.day * 0.05

  const m: Mini = {
    goal: goalFor(7, o),
    got: 0,
    progress: () => m.got / m.goal,
    update(dt) {
      clock += dt
      bowl += wrap(target - bowl) * Math.min(1, dt * 14)
      if (clock >= next) {
        next = clock + every * rand(0.75, 1.25)
        // Never straight at the bowl, never too far from it: worth chasing.
        const a = bowl + (Math.random() < 0.5 ? -1 : 1) * rand(0.6, 2.2)
        crumbs.push({ a, r: 0.05, v: rand(0.34, 0.46) + o.day * 0.03, shape: Math.floor(rand(0, 3)), spin: rand(0, 6) })
      }
      for (let i = crumbs.length - 1; i >= 0; i--) {
        const c = crumbs[i]
        c.r += c.v * dt
        c.spin += dt * 2
        if (c.r >= RIM - 0.04 && c.r < RIM + 0.04 && Math.abs(wrap(c.a - bowl)) < half) {
          crumbs.splice(i, 1)
          m.got++
          sfx.marimba(SCALE[2 + (caught++ % 6)], 0, 0.28)
          buzz(8)
          fx.burst(Math.cos(c.a) * RIM, Math.sin(c.a) * RIM, COLORS.breakfast, 10, 0.6)
        } else if (c.r > 1.02) {
          crumbs.splice(i, 1)
          sfx.tick(0.04)
        }
      }
    },
    draw(g, px) {
      // The bowl: a warm arc on the rim, with a soft glow.
      g.save()
      g.shadowColor = COLORS.breakfast
      g.shadowBlur = 18
      g.strokeStyle = COLORS.breakfast
      g.lineCap = 'round'
      g.lineWidth = 9 * px
      g.beginPath()
      g.arc(0, 0, RIM + 0.02, bowl - half, bowl + half)
      g.stroke()
      g.restore()
      g.strokeStyle = 'rgba(255,196,107,0.18)'
      g.lineWidth = 2 * px
      g.beginPath()
      g.arc(0, 0, RIM + 0.02, 0, Math.PI * 2)
      g.stroke()
      for (const c of crumbs) {
        const x = Math.cos(c.a) * c.r
        const y = Math.sin(c.a) * c.r
        const s = 0.028 + c.r * 0.03
        g.save()
        g.translate(x, y)
        g.rotate(c.spin)
        g.fillStyle = c.shape === 1 ? '#fff3d6' : COLORS.breakfast
        g.beginPath()
        if (c.shape === 0) g.arc(0, 0, s, 0, Math.PI * 2)
        else if (c.shape === 1) g.roundRect(-s, -s * 0.7, s * 2, s * 1.4, s * 0.4)
        else {
          g.moveTo(0, -s * 1.1)
          g.lineTo(s, s * 0.8)
          g.lineTo(-s, s * 0.8)
          g.closePath()
        }
        g.fill()
        g.restore()
      }
    },
    down(x, y) {
      target = Math.atan2(y, x)
    },
    move(x, y) {
      target = Math.atan2(y, x)
    },
    key(k, down) {
      if (!down) return
      if (k === 'ArrowLeft') target -= 0.35
      if (k === 'ArrowRight') target += 0.35
    },
  }
  return m
}
