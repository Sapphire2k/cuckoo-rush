// The clock face is the plan: each step is a slice, laid backward from the arrival at 12.
// The red slice after 12 is "late". The hand is now. The small mark is where you'll arrive.

import { angleOf, LATE_ZONE, START, type Step } from '../core/plan'
import type { Game } from '../core/game'
import { COLORS, CREAM, GOOD, LATE } from '../games/types'

const GAP = 0.45 // minutes of air between slices
const a = (t: number) => angleOf(t) - Math.PI / 2

function slice(g: CanvasRenderingContext2D, R: number, t0: number, t1: number) {
  if (t1 - t0 <= GAP * 2) return
  g.beginPath()
  g.arc(0, 0, R, a(t0 + GAP), a(t1 - GAP))
  g.stroke()
}

function spans(game: Game): { s: Step; t0: number; t1: number; state: 'past' | 'now' | 'next' }[] {
  const out: { s: Step; t0: number; t1: number; state: 'past' | 'now' | 'next' }[] = []
  const playing = game.phase === 'play' || game.phase === 'end'
  let t = game.phase === 'intro' ? START : game.now
  game.steps.forEach((s, i) => {
    if (s.end !== null && s.start !== null) out.push({ s, t0: s.start, t1: s.end, state: 'past' })
    else if (i === game.idx && playing && s.start !== null) {
      const end = game.curEnd()
      out.push({ s, t0: s.start, t1: Math.max(end, s.start + s.len), state: 'now' })
      t = end
    } else {
      out.push({ s, t0: t, t1: t + s.len, state: 'next' })
      t += s.len
    }
  })
  return out
}

/** `thick` makes the slices bolder, for the small wall clock. */
export function drawRing(g: CanvasRenderingContext2D, game: Game, R: number, time: number, thick = 1) {
  const W = R * 0.085 * thick
  g.lineCap = 'round'
  // Track and minute ticks.
  g.strokeStyle = 'rgba(255,255,255,0.05)'
  g.lineWidth = W
  g.beginPath()
  g.arc(0, 0, R, 0, Math.PI * 2)
  g.stroke()
  for (let m = START; m <= LATE_ZONE; m += 5) {
    const big = m % 15 === 0
    const r0 = R + W * 0.75
    const r1 = r0 + (big ? W * 0.55 : W * 0.3)
    g.strokeStyle = m > 0 ? 'rgba(255,111,142,0.5)' : big ? 'rgba(255,243,214,0.35)' : 'rgba(255,243,214,0.15)'
    g.lineWidth = big ? 2 : 1.2
    g.beginPath()
    g.moveTo(Math.cos(a(m)) * r0, Math.sin(a(m)) * r0)
    g.lineTo(Math.cos(a(m)) * r1, Math.sin(a(m)) * r1)
    g.stroke()
  }
  // The late zone.
  g.strokeStyle = 'rgba(255,111,142,0.14)'
  g.lineWidth = W
  slice(g, R, 0, LATE_ZONE)

  for (const { s, t0, t1, state } of spans(game)) {
    const c = COLORS[s.key]
    g.save()
    if (state === 'past') {
      g.globalAlpha = s.result === 'skipped' ? 0.18 : 0.38
      if (s.result === 'skipped') g.setLineDash([W * 0.2, W * 0.5])
      g.strokeStyle = c
      g.lineWidth = W * 0.55
      slice(g, R, t0, t1)
    } else if (state === 'now') {
      const planned = s.start! + s.len
      g.shadowColor = c
      g.shadowBlur = W * 1.2
      g.strokeStyle = c
      g.lineWidth = W
      slice(g, R, t0, Math.min(t1, planned + GAP))
      g.globalAlpha = 0.5
      g.shadowBlur = 0
      g.strokeStyle = '#140a22'
      g.lineWidth = W * 0.5
      slice(g, R, t0, Math.min(game.now, planned) + GAP) // the used part goes darker inside
      if (game.overtime) {
        g.globalAlpha = 0.85 + Math.sin(time * 8) * 0.15
        g.strokeStyle = LATE
        g.lineWidth = W
        slice(g, R, planned - GAP, game.now + GAP)
      }
    } else {
      // Squeezed steps run thinner and warmer: you can see the pressure.
      const squeeze = s.len / s.plan
      g.globalAlpha = 0.75
      g.strokeStyle = c
      g.lineWidth = W * (0.45 + 0.4 * squeeze)
      slice(g, R, t0, t1)
      if (s.fixed) {
        g.globalAlpha = 0.6
        g.strokeStyle = '#140a22'
        g.lineWidth = W * 0.12
        g.setLineDash([W * 0.15, W * 0.35])
        slice(g, R, t0, t1)
      }
    }
    g.restore()
  }

  // Arrival mark at 12.
  g.fillStyle = CREAM
  g.beginPath()
  g.arc(0, -R, W * 0.22, 0, Math.PI * 2)
  g.fill()

  // Where you'll arrive, if things go on like this.
  if (game.phase === 'play' || game.phase === 'ride') {
    const t = Math.min(LATE_ZONE, game.arrival)
    const ang = a(t)
    const r = R - W * 1.05
    g.fillStyle = game.arrival > 0.5 ? LATE : GOOD
    g.save()
    g.translate(Math.cos(ang) * r, Math.sin(ang) * r)
    g.rotate(ang + Math.PI / 2)
    g.beginPath()
    g.moveTo(0, -W * 0.35)
    g.lineTo(W * 0.28, W * 0.15)
    g.lineTo(-W * 0.28, W * 0.15)
    g.closePath()
    g.fill()
    g.restore()
  }

  // The hand: a glowing bead with a short tail.
  if (game.phase !== 'title') {
    const t = Math.min(LATE_ZONE, game.now)
    for (let k = 0; k < 10; k++) {
      g.globalAlpha = (1 - k / 10) * 0.35
      g.fillStyle = CREAM
      const tt = t - k * 0.18
      g.beginPath()
      g.arc(Math.cos(a(tt)) * R, Math.sin(a(tt)) * R, W * 0.3 * (1 - k / 14), 0, Math.PI * 2)
      g.fill()
    }
    g.globalAlpha = 1
    g.save()
    g.shadowColor = CREAM
    g.shadowBlur = W
    g.fillStyle = '#fffaf0'
    g.beginPath()
    g.arc(Math.cos(a(t)) * R, Math.sin(a(t)) * R, W * 0.38, 0, Math.PI * 2)
    g.fill()
    g.restore()
  }
}
