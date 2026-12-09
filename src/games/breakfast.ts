// Breakfast: the pan flips toast, eggs and cereal up into the kitchen. Slide the bowl to catch
// them as they fall. Gold counts double. Burnt toast breaks your streak: let it drop.

import { sfx, SCALE, buzz } from '../audio/synth'
import { fx } from '../render/fx'
import { bowl, food, pan, FOODS } from '../render/food'
import { streak } from '../core/streak'
import { COLORS, GOLD, LATE, clamp, goalFor, goldChance, rand, view, type Mini, type MiniOpts } from './types'

interface Bit {
  x: number
  y: number
  vx: number
  vy: number
  kind: number
  look: '' | 'gold' | 'burnt'
  spin: number
}

const G = 2.4

export function breakfast(o: MiniOpts): Mini {
  const bits: Bit[] = []
  let clock = 0
  let next = 0.5
  let bx = 0
  let target = 0
  let tip = 0
  let hot = 0
  let caught = 0
  const w = (0.44 - o.day * 0.025) / Math.sqrt(o.spice)
  const every = (0.95 - o.day * 0.06) / o.spice
  const burnt = 0.1 + o.day * 0.025 + (o.spice > 1 ? 0.05 : 0)
  const panAt = () => ({ x: 0, y: view.top + 0.55 })
  const bowlY = () => view.hh - 0.3

  function flip() {
    const p = panAt()
    // Aim at a spot the bowl can reach, then work out the throw from it.
    const land = clamp(bx + (Math.random() < 0.5 ? -1 : 1) * rand(0.25, 1.1), -0.82, 0.82)
    // Up a little (never into the clock), then down to the bowl.
    const vy = -rand(0.85, 1.15) * Math.sqrt(o.spice)
    const dy = bowlY() - p.y
    const t = (-vy + Math.sqrt(vy * vy + 2 * G * dy)) / G
    const r = Math.random()
    const look = r < burnt ? 'burnt' : r < burnt + goldChance(o) ? 'gold' : ''
    bits.push({ x: p.x, y: p.y, vx: (land - p.x) / t, vy, kind: look === 'burnt' ? 0 : Math.floor(rand(0, FOODS)), look, spin: rand(0, 6) })
    tip = 1
    sfx.tick(0.05)
  }
  // Lets the WebKit play-through follow the food with real touches.
  if (import.meta.env.DEV) Object.assign(window, { __peek: () => ({ bits, by: bowlY() }) })

  const m: Mini = {
    goal: goalFor(o.event === 'cat' ? 9 : 7, o),
    got: 0,
    progress: () => m.got / m.goal,
    update(dt) {
      clock += dt
      tip = Math.max(0, tip - dt * 4)
      hot = Math.max(0, hot - dt * 2)
      bx += (target - bx) * Math.min(1, dt * 16)
      if (clock >= next) {
        next = clock + every * rand(0.7, 1.3)
        flip()
        // Sometimes two at once, to the two sides.
        if (Math.random() < 0.12 * o.spice) setTimeout(flip, 140)
      }
      const by = bowlY()
      for (let i = bits.length - 1; i >= 0; i--) {
        const b = bits[i]
        const was = b.y
        b.vy += G * dt
        b.x += b.vx * dt
        b.y += b.vy * dt
        b.spin += dt * 5
        if (b.vy > 0 && was < by - 0.02 && b.y >= by - 0.02 && Math.abs(b.x - bx) < w / 2 + 0.03) {
          bits.splice(i, 1)
          if (b.look === 'burnt') {
            streak.miss()
            hot = 1
            sfx.thud(0.14)
            fx.say(bx, by - 0.2, '×', LATE)
            fx.burst(b.x, by, '#6b5a50', 10, 0.5)
            continue
          }
          const gold = b.look === 'gold'
          m.got = Math.min(m.goal, m.got + (gold ? 2 : 1))
          streak.hit(b.x, by - 0.1, gold)
          sfx.marimba(SCALE[2 + (caught++ % 6) + (gold ? 2 : 0)], 0, 0.28)
          buzz(8)
          fx.burst(b.x, by - 0.03, gold ? GOLD : COLORS.breakfast, gold ? 18 : 10, 0.6)
        } else if (b.y > view.hh + 0.2) {
          bits.splice(i, 1)
          if (b.look !== 'burnt') streak.miss()
          sfx.tick(0.04)
        }
      }
    },
    draw(g, px, time) {
      const p = panAt()
      g.save()
      g.translate(p.x, p.y)
      pan(g, px, time, 0.26, tip)
      g.restore()
      for (const b of bits) {
        g.save()
        g.translate(b.x, b.y)
        g.rotate(b.spin)
        food(g, b.kind, 0.065, b.look)
        g.restore()
      }
      bowl(g, bx, bowlY(), w, m.got, hot)
    },
    down(x) {
      target = clamp(x, -0.85, 0.85)
    },
    move(x) {
      target = clamp(x, -0.85, 0.85)
    },
    key(k, down) {
      if (!down) return
      if (k === 'ArrowLeft') target = clamp(target - 0.3, -0.85, 0.85)
      if (k === 'ArrowRight') target = clamp(target + 0.3, -0.85, 0.85)
    },
  }
  return m
}
