// Wash up: bubbles rise up the whole bathroom. Tap them; each pop plays the next note of a tune.
// Let one float away and the streak ends. Gold bubbles count double.

import { sfx, SCALE, buzz } from '../audio/synth'
import { fx } from '../render/fx'
import { streak } from '../core/streak'
import { COLORS, CREAM, GOLD, goalFor, goldChance, rand, view, type Mini, type MiniOpts } from './types'

interface Bubble {
  x: number
  y: number
  r: number
  vy: number
  phase: number
  popped: number
  gold: boolean
}

/** "Cu-ckoo" spelled on the pentatonic scale, then up and back. */
const TUNE = [4, 2, 4, 2, 3, 5, 6, 5, 4, 2, 1, 2]

export function wash(o: MiniOpts): Mini {
  const bubbles: Bubble[] = []
  let clock = 0
  let next = 0
  let note = 0
  const big = o.event === 'sunny' ? 1.2 : 1
  const every = (0.5 - o.day * 0.03) / o.spice
  const rise = (0.4 + o.day * 0.05) * o.spice

  const m: Mini = {
    goal: goalFor(8, o),
    got: 0,
    progress: () => m.got / m.goal,
    update(dt) {
      clock += dt
      if (clock >= next) {
        next = clock + every * rand(0.6, 1.4)
        // Now and then a little cluster comes up together.
        const n = Math.random() < 0.15 ? 3 : 1
        const x0 = rand(-0.75, 0.75)
        for (let i = 0; i < n; i++) {
          const gold = Math.random() < goldChance(o)
          bubbles.push({ x: x0 + (i - (n - 1) / 2) * 0.24, y: view.hh + 0.2 + i * 0.12, r: rand(0.11, 0.17) * big, vy: rise * rand(0.8, 1.25) * (gold ? 1.35 : 1), phase: rand(0, 6), popped: 0, gold })
        }
      }
      for (const b of bubbles) {
        if (b.popped) b.popped += dt
        else b.y -= b.vy * dt
      }
      for (let i = bubbles.length - 1; i >= 0; i--) {
        const b = bubbles[i]
        if (!b.popped && b.y < view.top - 0.1) {
          bubbles.splice(i, 1)
          streak.miss()
        } else if (b.popped > 0.25) bubbles.splice(i, 1)
      }
    },
    draw(g, px, time) {
      for (const b of bubbles) {
        const x = b.x + Math.sin(time * 2 + b.phase) * 0.05
        g.globalAlpha = Math.max(0, Math.min(1, (b.y - view.top + 0.1) / 0.25))
        if (b.popped) {
          const k = b.popped / 0.25
          g.strokeStyle = b.gold ? GOLD : CREAM
          g.globalAlpha *= 1 - k
          g.lineWidth = 2 * px
          g.beginPath()
          g.arc(x, b.y, b.r * (1 + k * 0.8), 0, Math.PI * 2)
          g.stroke()
          g.globalAlpha = 1
          continue
        }
        const tint = b.gold ? '255,215,94' : '111,227,212'
        const grad = g.createRadialGradient(x - b.r * 0.3, b.y - b.r * 0.3, b.r * 0.1, x, b.y, b.r)
        grad.addColorStop(0, 'rgba(255,255,255,0.5)')
        grad.addColorStop(0.6, `rgba(${tint},0.22)`)
        grad.addColorStop(1, `rgba(${tint},0.55)`)
        g.fillStyle = grad
        if (b.gold) {
          g.shadowColor = GOLD
          g.shadowBlur = 16
        }
        g.beginPath()
        g.arc(x, b.y, b.r, 0, Math.PI * 2)
        g.fill()
        g.shadowBlur = 0
        g.strokeStyle = 'rgba(255,243,214,0.55)'
        g.lineWidth = 1.5 * px
        g.stroke()
        g.strokeStyle = 'rgba(255,255,255,0.75)'
        g.lineWidth = 2.5 * px
        g.beginPath()
        g.arc(x, b.y, b.r * 0.68, -2.5, -1.7)
        g.stroke()
      }
      g.globalAlpha = 1
    },
    down(x, y) {
      let best: Bubble | null = null
      let bestD = Infinity
      for (const b of bubbles) {
        if (b.popped) continue
        const d = Math.hypot(b.x - x, b.y - y) - b.r
        if (d < 0.08 && d < bestD) {
          best = b
          bestD = d
        }
      }
      if (!best) return
      best.popped = 0.0001
      m.got = Math.min(m.goal, m.got + (best.gold ? 2 : 1))
      streak.hit(best.x, best.y, best.gold)
      sfx.marimba(SCALE[TUNE[note++ % TUNE.length] + (best.gold ? 3 : 0)])
      buzz(8)
      fx.burst(best.x, best.y, best.gold ? GOLD : COLORS.wash, best.gold ? 18 : 9, 0.7)
    },
  }
  return m
}
