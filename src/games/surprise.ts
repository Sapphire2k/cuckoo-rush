// A little surprise that can drift through any step: a golden alarm clock.
// Tap it before it floats away for Flow and a handful of points.

import { sfx, buzz } from '../audio/synth'
import { fx } from '../render/fx'
import { streak } from '../core/streak'
import { dot } from '../render/shapes'
import { GOLD, rand, view } from './types'
import { t } from '../i18n'

const R = 0.12

interface Gift {
  x: number
  y: number
  vx: number
  life: number
  got: number
}

let gift: Gift | null = null
let wait = 0

export const surprise = {
  /** A new step: maybe one surprise, a few seconds in. */
  arm(chance: number) {
    gift = null
    wait = Math.random() < chance ? rand(2.5, 7) : -1
  },

  update(dt: number) {
    if (wait > 0) {
      wait -= dt
      if (wait <= 0) {
        const left = Math.random() < 0.5
        gift = { x: left ? -1.15 : 1.15, y: rand(view.top + 0.3, view.hh - 0.5), vx: (left ? 1 : -1) * rand(0.32, 0.42), life: 0, got: 0 }
        sfx.chime(1760, 0, 0.05)
      }
    }
    if (!gift) return
    gift.life += dt
    if (gift.got) {
      gift.got += dt
      if (gift.got > 0.5) gift = null
      return
    }
    gift.x += gift.vx * dt
    if (Math.abs(gift.x) > 1.25) gift = null
  },

  /** True when the tap took the surprise (and so should not reach the step). */
  tap(x: number, y: number): boolean {
    if (!gift || gift.got || Math.hypot(x - gift.x, y - gift.y) > R * 1.6) return false
    gift.got = 0.0001
    sfx.cuckoo(0, 0.2)
    buzz(15)
    fx.burst(gift.x, gift.y, GOLD, 22, 1.1)
    fx.say(gift.x, gift.y - 0.18, t('flowOn'), GOLD)
    streak.pending += 80
    streak.give(5)
    return true
  },

  draw(g: CanvasRenderingContext2D, px: number, time: number) {
    if (!gift) return
    const k = gift.got ? 1 + gift.got * 2 : 1
    const y = gift.y + Math.sin(time * 3) * 0.04
    g.save()
    g.translate(gift.x, y)
    g.scale(k, k)
    g.globalAlpha = gift.got ? Math.max(0, 1 - gift.got * 2) : 1
    g.rotate(Math.sin(time * 9) * 0.12)
    g.shadowColor = GOLD
    g.shadowBlur = 24
    dot(g, -R * 0.62, -R * 0.78, R * 0.32, GOLD)
    dot(g, R * 0.62, -R * 0.78, R * 0.32, GOLD)
    dot(g, 0, 0, R, GOLD)
    g.shadowBlur = 0
    dot(g, 0, 0, R * 0.78, '#fff8e0')
    g.strokeStyle = '#3a2a10'
    g.lineWidth = 3 * px
    g.lineCap = 'round'
    g.beginPath()
    g.moveTo(0, 0)
    g.lineTo(0, -R * 0.55)
    g.moveTo(0, 0)
    g.lineTo(R * 0.4, R * 0.15)
    g.stroke()
    g.restore()
    g.globalAlpha = 1
  },
}
