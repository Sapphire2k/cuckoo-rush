// Commute: the road runs toward you. Tap left or right to change lanes.
// Cars slow you down, green lights carry you, coffee is a treat. Every car you dodge adds to the streak.
// It can't be squeezed: only a faster ride makes it shorter. It ends at the office door.

import { sfx, buzz } from '../audio/synth'
import { fx } from '../render/fx'
import { drawRunner } from '../render/runner'
import { car, cup, LANES, office, rain, road, signal } from '../render/street'
import { streak } from '../core/streak'
import { COLORS, GOLD, GOOD, LATE, rand, view, type Mini, type MiniOpts } from './types'

type Kind = 'car' | 'green' | 'coffee'

interface Thing {
  y: number
  lane: number
  kind: Kind
  passed: boolean
}

const PACE = { walk: 1, bike: 1.15, taxi: 1.35, rocket: 1.2 }

export function commute(o: MiniOpts, minutes: number): Mini {
  const things: Thing[] = []
  const rocket = o.ride === 'rocket'
  const wet = o.event === 'rain'
  const pace = PACE[o.ride] * (1 + o.day * 0.06) * (wet ? 0.85 : 1)
  const greens = o.event === 'sunny' ? 0.32 : 0.2
  let lane = 1
  let laneX = 0
  let dist = 0
  let clock = 0
  let next = 0.8
  let slow = 0
  let boost = 0
  let roll = 0
  const meY = () => view.hh - 0.42

  function spawn() {
    const y = -view.hh - 0.25
    const r = Math.random()
    const kind: Kind = rocket ? (r < 0.35 ? 'coffee' : 'green') : r < 0.08 ? 'coffee' : r < 0.08 + greens ? 'green' : 'car'
    const l = Math.floor(rand(0, 3))
    things.push({ y, lane: l, kind, passed: false })
    // Two cars side by side: there's one way through.
    if (kind === 'car' && Math.random() < (0.2 + o.day * 0.05) * o.spice) things.push({ y, lane: (l + (Math.random() < 0.5 ? 1 : 2)) % 3, kind: 'car', passed: false })
  }

  const m: Mini = {
    goal: 1,
    got: 0,
    progress: () => Math.min(1, dist),
    update(dt, dm) {
      clock += dt
      slow = Math.max(0, slow - dt)
      boost = Math.max(0, boost - dt)
      const k = slow > 0 ? 0.35 : boost > 0 ? 1.6 : 1
      dist += (dm / minutes) * k
      if (dist >= 1) m.got = 1
      laneX += (LANES[lane] - laneX) * Math.min(1, dt * 16)
      const v = 1.15 * pace * k * dt
      roll += v
      if (rocket) fx.burst(laneX, meY() + 0.12, COLORS.commute, 1, 0.3)
      if (clock >= next && dist < 0.85) {
        next = clock + ((0.75 - o.day * 0.05) * rand(0.7, 1.3)) / (pace * o.spice)
        spawn()
      }
      const me = meY()
      for (let i = things.length - 1; i >= 0; i--) {
        const t = things[i]
        t.y += v
        const x = LANES[t.lane]
        if (!t.passed && Math.abs(t.y - me) < 0.1 && t.lane === lane) {
          things.splice(i, 1)
          if (t.kind === 'green') {
            boost = 1.4
            sfx.chime(1568, 0, 0.08)
            fx.burst(x, me, GOOD, 12, 0.6)
          } else if (t.kind === 'coffee') {
            streak.hit(x, me, true)
            boost = 0.8
            sfx.chime(1760, 0, 0.08)
            sfx.chime(2093, 0.08, 0.06)
            fx.burst(x, me, GOLD, 18, 0.8)
          } else {
            streak.miss()
            slow = 0.9
            sfx.thud()
            buzz(25)
            fx.shake(7)
            fx.burst(x, me, LATE, 14, 0.8)
          }
          continue
        }
        if (!t.passed && t.y > me + 0.12) {
          t.passed = true
          if (t.kind === 'car') streak.hit(laneX, me - 0.1)
        }
        if (t.y > view.hh + 0.3) things.splice(i, 1)
      }
    },
    draw(g, px, time) {
      road(g, px, roll, view.hh)
      const me = meY()
      if (dist > 0.8) office(g, px, -view.hh - 0.1 + ((dist - 0.8) / 0.2) * (me - 0.2 + view.hh + 0.1), (dist - 0.8) / 0.2, time)
      for (const t of things) {
        g.save()
        g.translate(LANES[t.lane], t.y)
        if (t.kind === 'car') {
          g.rotate(Math.PI / 2)
          car(g, 0.11, LATE)
        } else if (t.kind === 'green') signal(g, 0.065, px, GOOD)
        else cup(g, 0.07, px, time)
        g.restore()
      }
      const bob = rocket ? Math.sin(time * 18) * 0.01 : Math.abs(Math.sin(time * 12)) * -0.025
      drawRunner(g, laneX, me + bob, 0.16, o.ride, slow > 0)
      if (wet) rain(g, px, time, view.hh)
    },
    down(x) {
      lane = Math.max(0, Math.min(2, lane + (x < laneX ? -1 : 1)))
    },
    key(k, down) {
      if (!down) return
      if (k === 'ArrowLeft') lane = Math.max(0, lane - 1)
      if (k === 'ArrowRight') lane = Math.min(2, lane + 1)
    },
  }
  return m
}
