// Get dressed: three clothes rails slide through the mirror. Tap when the piece in the mirror
// matches today's outfit (the card up top). Shirts first, then trousers, then shoes.
// Tricky mornings, a rail can change direction on you.

import { sfx, SCALE, buzz } from '../audio/synth'
import { fx } from '../render/fx'
import { figure, hook, PIECES } from '../render/clothes'
import { rrect } from '../render/shapes'
import { streak } from '../core/streak'
import { CREAM, GOLD, LATE, goldChance, rand, view, type Mini, type MiniOpts } from './types'

const PALETTE = ['#ff94b8', '#6fe3d4', '#ffc46b', '#b9a3ff', '#7ee0a1']
const SIZES = [0.15, 0.13, 0.11]
const GAP = 0.5
const WIN = 0.2

interface Rail {
  colors: string[]
  off: number
  speed: number
  locked: boolean
  pause: number
  shake: number
  flip: number
  gold: boolean
}

const shuffle = <T>(xs: T[]) => xs.map((x) => [Math.random(), x] as const).sort((a, b) => a[0] - b[0]).map((p) => p[1])
const wrap = (x: number, L: number) => ((((x + L / 2) % L) + L) % L) - L / 2

export function dress(o: MiniOpts): Mini {
  const segs = o.day >= 2 ? 5 : 4
  const outfit = shuffle(PALETTE).slice(0, 3)
  const base = ((0.55 + o.day * 0.08) * o.spice) / (0.6 + 0.4 * o.ratio)
  const flips = o.spice > 1 || o.day >= 3
  const rails: Rail[] = outfit.map((want, i) => {
    const set = shuffle([want, ...shuffle(PALETTE.filter((c) => c !== want)).slice(0, segs - 1)])
    return {
      colors: [...set, ...set],
      off: rand(0, 4),
      speed: base * (i % 2 ? -1 : 1) * rand(0.85, 1.2),
      locked: false,
      pause: 0,
      shake: 0,
      flip: rand(1.5, 3.5),
      gold: Math.random() < goldChance(o) * 3,
    }
  })
  const L = segs * 2 * GAP
  const rowY = (i: number) => view.top + 0.32 + i * ((view.hh - 0.3 - view.top - 0.32) / 2)
  const xOf = (r: Rail, k: number) => wrap(r.off + k * GAP, L)
  const under = (r: Rail) => r.colors.findIndex((_, k) => Math.abs(xOf(r, k)) < GAP / 2)

  const m: Mini = {
    goal: 3,
    got: 0,
    progress: () => m.got / m.goal,
    update(dt) {
      rails.forEach((r, i) => {
        r.shake = Math.max(0, r.shake - dt * 3)
        if (r.locked) {
          // Settle the matched piece right in the mirror.
          const k = r.colors.reduce((best, c, j) => (c === outfit[i] && Math.abs(xOf(r, j)) < Math.abs(xOf(r, best)) ? j : best), r.colors.indexOf(outfit[i]))
          r.off -= xOf(r, k) * Math.min(1, dt * 12)
          return
        }
        if (r.pause > 0) return void (r.pause -= dt)
        r.off += r.speed * dt
        if (flips && (r.flip -= dt) <= 0) {
          r.flip = rand(1.4, 3.2)
          r.speed = -r.speed * rand(0.9, 1.15)
        }
      })
    },
    draw(g, px, time) {
      // Today's outfit, pinned up in the corner.
      const cy = (view.top - view.hh) / 2 + 0.02
      g.save()
      g.translate(-0.7, cy)
      g.fillStyle = 'rgba(255,243,214,0.08)'
      g.beginPath()
      rrect(g, -0.22, -0.32, 0.44, 0.6, 0.06)
      g.fill()
      g.scale(1.25, 1.25)
      figure(g, outfit, rails.map((r) => r.locked), px)
      g.restore()
      // The mirror the rails slide through.
      const yA = rowY(0) - 0.25
      const yB = rowY(2) + 0.2
      g.fillStyle = 'rgba(143,233,255,0.06)'
      g.strokeStyle = 'rgba(255,243,214,0.5)'
      g.lineWidth = 2 * px
      g.beginPath()
      rrect(g, -WIN, yA, WIN * 2, yB - yA, 0.1)
      g.fill()
      g.stroke()
      g.fillStyle = CREAM
      g.beginPath()
      g.moveTo(0, yA + 0.05)
      g.lineTo(-0.04, yA - 0.02)
      g.lineTo(0.04, yA - 0.02)
      g.fill()
      rails.forEach((r, i) => {
        const y = rowY(i)
        const active = !r.locked && rails.findIndex((x) => !x.locked) === i
        const wob = r.shake ? Math.sin(time * 60) * r.shake * 0.03 : 0
        g.strokeStyle = active ? 'rgba(255,243,214,0.45)' : 'rgba(255,243,214,0.15)'
        g.lineWidth = (active ? 4 : 2.5) * px
        g.beginPath()
        g.moveTo(-1.1, y - SIZES[i] * 1.1)
        g.lineTo(1.1, y - SIZES[i] * 1.1)
        g.stroke()
        r.colors.forEach((c, k) => {
          const x = xOf(r, k) + wob
          if (Math.abs(x) > 1.2) return
          const mine = c === outfit[i]
          g.globalAlpha = r.locked ? (mine && Math.abs(x) < GAP / 2 ? 1 : 0.12) : active ? 1 : 0.38
          g.save()
          g.translate(x, y)
          if (r.gold && mine && !r.locked) {
            g.shadowColor = GOLD
            g.shadowBlur = 16
          }
          if (i < 2) hook(g, SIZES[i], px)
          PIECES[i](g, SIZES[i], c, px)
          g.restore()
        })
        g.globalAlpha = 1
      })
    },
    down() {
      const r = rails.find((x) => !x.locked)
      if (!r) return
      const i = rails.indexOf(r)
      const k = under(r)
      if (k >= 0 && r.colors[k] === outfit[i]) {
        r.locked = true
        m.got++
        streak.hit(0, rowY(i), r.gold)
        sfx.marimba(SCALE[3 + i * 2 + (r.gold ? 1 : 0)], 0, 0.3)
        buzz(10)
        fx.burst(0, rowY(i), r.gold ? GOLD : outfit[i], r.gold ? 20 : 12, 0.7)
      } else {
        streak.miss()
        r.pause = 0.45
        r.shake = 1
        sfx.thud(0.15)
        fx.say(0, rowY(i) - 0.22, '×', LATE)
      }
    },
    key(k, down) {
      if (down && k === ' ') m.down?.(0, 0)
    },
  }
  return m
}
