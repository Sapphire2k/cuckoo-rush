// Commute: the cuckoo runs the inner or outer lane while the road turns under it.
// Red lights slow you down, green lights carry you. It ends when you reach the door.
// It can't be squeezed: only a faster ride makes it shorter.

import { sfx, buzz } from '../audio/synth'
import { fx } from '../render/fx'
import { drawRunner } from '../render/runner'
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
      g.setLineDash([6 * px, 10 * px])
      g.lineDashOffset = -roll * 40
      g.strokeStyle = 'rgba(255,243,214,0.14)'
      g.lineWidth = 2 * px
      for (const r of LANES) {
        g.beginPath()
        g.arc(0, 0, r, 0, Math.PI * 2)
        g.stroke()
      }
      g.setLineDash([])
      // The door you are running to: it comes around as you get close.
      const doorA = HIT - (1 - dist) * Math.PI * 5
      if (dist > 0.75) {
        const x = Math.cos(doorA) * 0.64
        const y = Math.sin(doorA) * 0.64
        g.fillStyle = 'rgba(255,154,60,0.25)'
        g.beginPath()
        g.arc(x, y, 0.16, 0, Math.PI * 2)
        g.fill()
        g.fillStyle = COLORS.commute
        g.beginPath()
        g.roundRect(x - 0.05, y - 0.08, 0.1, 0.14, [0.05, 0.05, 0.01, 0.01])
        g.fill()
      }
      for (const t of things) {
        const r = LANES[t.lane]
        const x = Math.cos(t.a) * r
        const y = Math.sin(t.a) * r
        const fade = Math.min(1, (t.a - SPAWN) * 3)
        g.globalAlpha = fade
        g.fillStyle = t.green ? GOOD : LATE
        g.shadowColor = g.fillStyle
        g.shadowBlur = 12
        g.beginPath()
        g.arc(x, y, t.green ? 0.045 : 0.06, 0, Math.PI * 2)
        g.fill()
        g.shadowBlur = 0
        if (!t.green) {
          g.fillStyle = 'rgba(20,10,30,0.6)'
          g.fillRect(x - 0.03, y - 0.008, 0.06, 0.016)
        }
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
