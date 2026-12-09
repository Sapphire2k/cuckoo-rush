// Breakfast: the pan flips toast, eggs and cereal out toward the rim. Turn the bowl to catch them.

import { sfx, SCALE, buzz } from '../audio/synth'
import { fx } from '../render/fx'
import { bowl, food, pan, FOODS } from '../render/food'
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
  let bowlAt = Math.PI / 2
  let target = bowlAt
  let caught = 0
  const half = 0.42 - o.day * 0.03
  const every = 0.85 - o.day * 0.05

  const m: Mini = {
    goal: goalFor(7, o),
    got: 0,
    progress: () => m.got / m.goal,
    update(dt) {
      clock += dt
      bowlAt += wrap(target - bowlAt) * Math.min(1, dt * 14)
      if (clock >= next) {
        next = clock + every * rand(0.75, 1.25)
        // Never straight at the bowl, never too far from it: worth chasing.
        const a = bowlAt + (Math.random() < 0.5 ? -1 : 1) * rand(0.6, 2.2)
        crumbs.push({ a, r: 0.16, v: rand(0.34, 0.46) + o.day * 0.03, shape: Math.floor(rand(0, FOODS)), spin: rand(0, 6) })
      }
      for (let i = crumbs.length - 1; i >= 0; i--) {
        const c = crumbs[i]
        c.r += c.v * dt
        c.spin += dt * 2
        if (c.r >= RIM - 0.04 && c.r < RIM + 0.04 && Math.abs(wrap(c.a - bowlAt)) < half) {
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
    draw(g, px, time) {
      pan(g, px, time)
      g.strokeStyle = 'rgba(255,196,107,0.14)'
      g.lineWidth = 2 * px
      g.setLineDash([4 * px, 8 * px])
      g.beginPath()
      g.arc(0, 0, RIM, 0, Math.PI * 2)
      g.stroke()
      g.setLineDash([])
      for (const c of crumbs) {
        g.save()
        g.translate(Math.cos(c.a) * c.r, Math.sin(c.a) * c.r)
        g.rotate(c.spin)
        food(g, c.shape, 0.045 + c.r * 0.035)
        g.restore()
      }
      bowl(g, bowlAt, RIM, half, m.got)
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
