// Bathroom: hold to fill the circle, let go inside the ring. Slow breath, quick morning.

import { sfx, SCALE, buzz } from '../audio/synth'
import { fx } from '../render/fx'
import { COLORS, CREAM, LATE, goalFor, rand, type Mini, type MiniOpts } from './types'

export function toilet(o: MiniOpts): Mini {
  let size = 0
  let holding = false
  let band = rand(0.45, 0.78)
  let flash = 0
  let flashColor = CREAM
  const width = (0.075 - o.day * 0.006) * (0.8 + 0.2 * o.ratio)
  const grow = 0.62 + o.day * 0.06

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
      fx.burst(0, -size, COLORS.toilet, 14, 0.8)
      fx.say(0, 0, '✓', COLORS.toilet)
      flashColor = COLORS.toilet
      band = rand(0.4, 0.8)
    } else {
      sfx.thud(0.14)
      fx.say(0, 0, size < band ? '…' : '!', LATE)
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
      if (holding) {
        size += grow * dt * (1 + size * 0.6)
        if (size > 1) {
          holding = false
          sfx.thud(0.16)
          flashColor = LATE
          flash = 1
        }
      } else size = Math.max(0, size - dt * 1.6)
    },
    draw(g, px, time) {
      // The target ring, breathing gently.
      const pulse = 1 + Math.sin(time * 3) * 0.01
      g.fillStyle = 'rgba(185,163,255,0.14)'
      g.beginPath()
      g.arc(0, 0, (band + width) * pulse, 0, Math.PI * 2)
      g.arc(0, 0, Math.max(0, band - width) * pulse, 0, Math.PI * 2, true)
      g.fill()
      g.strokeStyle = 'rgba(185,163,255,0.7)'
      g.lineWidth = 1.5 * px
      for (const r of [band - width, band + width]) {
        g.beginPath()
        g.arc(0, 0, Math.max(0, r) * pulse, 0, Math.PI * 2)
        g.stroke()
      }
      // The water circle.
      if (size > 0.01) {
        const inside = Math.abs(size - band) <= width
        const grad = g.createRadialGradient(0, 0, 0, 0, 0, size)
        grad.addColorStop(0, 'rgba(185,163,255,0.05)')
        grad.addColorStop(1, inside ? 'rgba(185,163,255,0.55)' : 'rgba(255,243,214,0.32)')
        g.fillStyle = grad
        g.beginPath()
        g.arc(0, 0, size, 0, Math.PI * 2)
        g.fill()
        g.strokeStyle = inside ? COLORS.toilet : CREAM
        g.lineWidth = 2.5 * px
        g.stroke()
        for (let i = 1; i <= 2; i++) {
          g.globalAlpha = 0.25
          g.beginPath()
          g.arc(0, 0, size * (0.33 * i + Math.sin(time * 4 + i) * 0.03), 0, Math.PI * 2)
          g.stroke()
        }
        g.globalAlpha = 1
      }
      if (flash > 0) {
        g.globalAlpha = flash * 0.5
        g.strokeStyle = flashColor
        g.lineWidth = 6 * px
        g.beginPath()
        g.arc(0, 0, band * (1 + (1 - flash) * 0.25), 0, Math.PI * 2)
        g.stroke()
        g.globalAlpha = 1
      }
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
