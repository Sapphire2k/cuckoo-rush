// Wash up: bubbles rise through the disc. Tap them. Each pop plays the next note of a tune.

import { sfx, SCALE, buzz } from '../audio/synth'
import { fx } from '../render/fx'
import { COLORS, CREAM, goalFor, rand, type Mini, type MiniOpts } from './types'

interface Bubble {
  x: number
  y: number
  r: number
  vy: number
  phase: number
  popped: number
}

/** "Cu-ckoo" spelled on the pentatonic scale, then up and back. */
const TUNE = [4, 2, 4, 2, 3, 5, 6, 5, 4, 2, 1, 2]

export function wash(o: MiniOpts): Mini {
  const bubbles: Bubble[] = []
  let clock = 0
  let next = 0
  let note = 0
  const every = 0.42 - o.day * 0.025
  const rise = 0.36 + o.day * 0.04

  const m: Mini = {
    goal: goalFor(7, o),
    got: 0,
    progress: () => m.got / m.goal,
    update(dt) {
      clock += dt
      if (clock >= next) {
        next = clock + every * rand(0.7, 1.3)
        bubbles.push({ x: rand(-0.62, 0.62), y: 1.15, r: rand(0.08, 0.13), vy: rise * rand(0.8, 1.2), phase: rand(0, 6), popped: 0 })
      }
      for (const b of bubbles) {
        if (b.popped) b.popped += dt
        else b.y -= b.vy * dt
      }
      for (let i = bubbles.length - 1; i >= 0; i--) {
        const b = bubbles[i]
        if (b.y < -1.2 || b.popped > 0.25) bubbles.splice(i, 1)
      }
    },
    draw(g, px, time) {
      for (const b of bubbles) {
        const x = b.x + Math.sin(time * 2 + b.phase) * 0.04
        g.globalAlpha = Math.max(0, Math.min(1, (0.95 - Math.hypot(x, b.y)) / 0.2))
        if (b.popped) {
          const k = b.popped / 0.25
          g.strokeStyle = CREAM
          g.globalAlpha *= 1 - k
          g.lineWidth = 2 * px
          g.beginPath()
          g.arc(x, b.y, b.r * (1 + k * 0.8), 0, Math.PI * 2)
          g.stroke()
          g.globalAlpha = 1
          continue
        }
        const grad = g.createRadialGradient(x - b.r * 0.3, b.y - b.r * 0.3, b.r * 0.1, x, b.y, b.r)
        grad.addColorStop(0, 'rgba(255,255,255,0.45)')
        grad.addColorStop(0.6, 'rgba(111,227,212,0.22)')
        grad.addColorStop(1, 'rgba(111,227,212,0.5)')
        g.fillStyle = grad
        g.beginPath()
        g.arc(x, b.y, b.r, 0, Math.PI * 2)
        g.fill()
        g.strokeStyle = 'rgba(255,243,214,0.55)'
        g.lineWidth = 1.5 * px
        g.stroke()
        g.strokeStyle = 'rgba(255,255,255,0.7)'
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
        if (d < 0.07 && d < bestD) {
          best = b
          bestD = d
        }
      }
      if (!best) return
      best.popped = 0.0001
      m.got++
      sfx.marimba(SCALE[TUNE[note++ % TUNE.length]])
      buzz(8)
      fx.burst(best.x, best.y, COLORS.wash, 9, 0.7)
    },
  }
  return m
}
