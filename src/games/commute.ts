// Commute: the cuckoo runs the inner or outer lane while the road turns under it.
// Red lights slow you down, green lights carry you. It ends when you reach the door.
// It can't be squeezed: only a faster ride makes it shorter.

import { sfx, buzz } from '../audio/synth'
import { fx } from '../render/fx'
import { drawRunner } from '../render/runner'
import { car, road, signal, town } from '../render/street'
import { COLORS, GOOD, LATE, rand, type Mini, type MiniOpts } from './types'

const LANES = [0.78, 0.5]
const HIT = Math.PI / 2
const SPAWN = -Math.PI / 2 + 0.25

interface Thing {
  a: number
  lane: number
  green: boolean
}

const PACE = { walk: 1, bike: 1.15, taxi: 1.35, rocket: 1 }

export function commute(o: MiniOpts, minutes: number): Mini {
  const things: Thing[] = []
  const rocket = o.ride === 'rocket'
  const pace = PACE[o.ride] * (1 + o.day * 0.06)
  let lane = 0
  let laneR = LANES[0]
  let dist = 0
  let clock = 0
  let next = 0.8
  let slow = 0
  let boost = 0
  let roll = 0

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
      laneR += (LANES[lane] - laneR) * Math.min(1, dt * 16)
      const spin = 1.25 * pace * k * dt
      roll += spin
      if (rocket) {
        fx.burst(Math.cos(HIT) * laneR - 0.05, Math.sin(HIT) * laneR, COLORS.commute, 1, 0.3)
        return
      }
      if (clock >= next && dist < 0.93) {
        next = clock + (0.72 - o.day * 0.05) * rand(0.7, 1.3) / pace
        const green = Math.random() < 0.24
        things.push({ a: SPAWN, lane: Math.random() < 0.5 ? 0 : 1, green })
        // Sometimes both lanes are blocked a little apart: you must weave.
        if (!green && Math.random() < 0.18 + o.day * 0.04) things.push({ a: SPAWN - 0.5, lane: Math.random() < 0.5 ? 0 : 1, green: false })
      }
      for (let i = things.length - 1; i >= 0; i--) {
        const t = things[i]
        t.a += spin
        if (Math.abs(t.a - HIT) < 0.13 && t.lane === lane) {
          things.splice(i, 1)
          const x = Math.cos(HIT) * LANES[lane]
          const y = Math.sin(HIT) * LANES[lane]
          if (t.green) {
            boost = 1.3
            sfx.chime(1568, 0, 0.08)
            fx.burst(x, y, GOOD, 10, 0.6)
          } else {
            slow = 0.9
            sfx.thud()
            buzz(25)
            fx.shake(7)
            fx.burst(x, y, LATE, 12, 0.8)
          }
        } else if (t.a > HIT + 0.6) things.splice(i, 1)
      }
    },
    draw(g, px, time) {
      road(g, px, roll)
      town(g, px, dist, time)
      for (const t of things) {
        const r = LANES[t.lane]
        g.globalAlpha = Math.min(1, (t.a - SPAWN) * 3)
        g.save()
        g.translate(Math.cos(t.a) * r, Math.sin(t.a) * r)
        if (t.green) signal(g, 0.04, px, GOOD)
        else {
          // Oncoming: the nose points the way the road carries it, toward you.
          g.rotate(t.a + Math.PI / 2)
          car(g, 0.06, LATE)
        }
        g.restore()
      }
      g.globalAlpha = 1
      const bob = rocket ? Math.sin(time * 18) * 0.008 : Math.abs(Math.sin(time * 12)) * -0.02
      drawRunner(g, Math.cos(HIT) * laneR, Math.sin(HIT) * laneR + bob, 0.11, o.ride, slow > 0)
    },
    down() {
      if (!rocket) lane = 1 - lane
    },
    key(k, down) {
      if (!down || rocket) return
      if (k === 'ArrowUp' || k === 'ArrowLeft') lane = 0
      if (k === 'ArrowDown' || k === 'ArrowRight') lane = 1
      if (k === ' ') lane = 1 - lane
    },
  }
  return m
}
