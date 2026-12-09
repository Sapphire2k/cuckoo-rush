// Breakfast props: the pan, the food it flips, the bowl that catches it.
// Each is drawn around (0, 0); sizes are in scene units.

import { dot, rrect } from './shapes'

type G = CanvasRenderingContext2D
export const FOODS = 3

/** 0 toast, 1 fried egg, 2 cereal loop. `look` is 'gold' or 'burnt' for the special ones. */
export function food(g: G, kind: number, s: number, look: '' | 'gold' | 'burnt' = '') {
  const gold = look === 'gold'
  const burnt = look === 'burnt'
  if (gold) {
    g.shadowColor = '#ffd75e'
    g.shadowBlur = 18
  }
  if (kind === 0) {
    // A slice of bread: square bottom, two round bumps on top.
    g.fillStyle = burnt ? '#2a1d18' : '#c9864a'
    g.beginPath()
    g.arc(-s * 0.45, -s * 0.35, s * 0.6, Math.PI, Math.PI * 1.9)
    g.arc(s * 0.45, -s * 0.35, s * 0.6, Math.PI * 1.1, 0)
    g.lineTo(s * 1.05, s)
    g.lineTo(-s * 1.05, s)
    g.closePath()
    g.fill()
    g.shadowBlur = 0
    g.fillStyle = burnt ? '#4a3328' : gold ? '#ffe9a0' : '#ffd99a'
    g.beginPath()
    rrect(g, -s * 0.82, -s * 0.45, s * 1.64, s * 1.25, s * 0.35)
    g.fill()
    if (burnt) {
      g.strokeStyle = 'rgba(180,170,160,0.5)'
      g.lineWidth = s * 0.12
      g.beginPath()
      g.moveTo(-s * 0.2, -s * 1.1)
      g.quadraticCurveTo(-s * 0.6, -s * 1.5, -s * 0.1, -s * 1.9)
      g.moveTo(s * 0.35, -s * 1.1)
      g.quadraticCurveTo(0, -s * 1.5, s * 0.45, -s * 1.9)
      g.stroke()
    }
  } else if (kind === 1) {
    g.fillStyle = gold ? '#fff2c2' : '#fff8ec'
    g.beginPath()
    g.arc(0, 0, s, 0, Math.PI * 2)
    g.arc(s * 0.7, s * 0.3, s * 0.65, 0, Math.PI * 2)
    g.arc(-s * 0.55, s * 0.5, s * 0.6, 0, Math.PI * 2)
    g.fill()
    g.shadowBlur = 0
    dot(g, s * 0.1, 0, s * 0.48, gold ? '#ffd75e' : '#ffb43c')
    dot(g, -s * 0.05, -s * 0.15, s * 0.14, 'rgba(255,255,255,0.7)')
  } else {
    g.strokeStyle = gold ? '#ffd75e' : '#ff9a3c'
    g.lineWidth = s * 0.55
    g.beginPath()
    g.arc(0, 0, s * 0.6, 0, Math.PI * 2)
    g.stroke()
    g.shadowBlur = 0
  }
}

/** The pan, handle to the right, with a little sizzle. `tip` tilts it as it flips. */
export function pan(g: G, px: number, time: number, s: number, tip: number) {
  g.save()
  g.rotate(-tip * 0.5)
  g.fillStyle = '#3a3442'
  g.beginPath()
  rrect(g, s * 0.95, -s * 0.12, s * 1.1, s * 0.24, s * 0.1)
  g.fill()
  g.save()
  g.scale(1, 0.42)
  dot(g, 0, 0, s, '#2f2a37')
  dot(g, 0, 0, s * 0.84, '#1d1a24')
  g.restore()
  g.strokeStyle = 'rgba(255,196,107,0.25)'
  g.lineWidth = 2 * px
  g.beginPath()
  g.ellipse(0, 0, s * 0.92, s * 0.38, 0, Math.PI * 1.1, Math.PI * 1.6)
  g.stroke()
  for (let i = 0; i < 6; i++) {
    const k = (time * 1.3 + i * 0.37) % 1
    const a = i * 2.4 + Math.floor(time * 1.3 + i * 0.37) * 1.7
    g.globalAlpha = 1 - k
    dot(g, Math.cos(a) * s * 0.5, Math.sin(a) * s * 0.2 - k * s * 0.4, s * 0.04, '#ffe7b8')
  }
  g.globalAlpha = 1
  g.restore()
}

/** A bowl seen from the side, open at the top, `w` wide. `full` foods peek over the rim. */
export function bowl(g: G, x: number, y: number, w: number, full: number, hot: number) {
  const hw = w / 2
  const d = hw * 0.62
  g.save()
  g.translate(x, y)
  for (let i = 0; i < Math.min(full, 9); i++) {
    g.save()
    g.translate((((i * 0.37) % 1.3) - 0.65) * hw, -0.012 - (i > 4 ? 0.035 : 0))
    food(g, i % FOODS, hw * 0.22)
    g.restore()
  }
  const grad = g.createLinearGradient(0, 0, 0, d)
  grad.addColorStop(0, '#fff3d6')
  grad.addColorStop(1, '#e8c99a')
  g.fillStyle = grad
  g.shadowColor = hot > 0 ? '#ff6f8e' : 'rgba(255,196,107,0.7)'
  g.shadowBlur = 18
  g.beginPath()
  g.moveTo(-hw, 0)
  g.ellipse(0, 0, hw, d, 0, Math.PI, 0, true)
  g.closePath()
  g.fill()
  g.shadowBlur = 0
  g.fillStyle = '#ffc46b'
  g.fillRect(-hw * 0.86, d * 0.28, hw * 1.72, d * 0.16)
  g.fillStyle = '#e8c99a'
  g.beginPath()
  rrect(g, -hw * 0.32, d * 0.92, hw * 0.64, d * 0.22, d * 0.08)
  g.fill()
  g.restore()
}
