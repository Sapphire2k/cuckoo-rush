// Breakfast props: the pan in the middle, the food it flips out, the bowl that catches it.
// All drawn around (0, 0) at size `s` unless noted, in disc units.

import { dot, rrect } from './shapes'

type G = CanvasRenderingContext2D
export const FOODS = 3

const CRUST = '#c9864a'
const CRUMB = '#ffd99a'

/** 0 toast, 1 fried egg, 2 cereal loop. */
export function food(g: G, kind: number, s: number) {
  if (kind === 0) {
    // A slice of bread: square bottom, two round bumps on top.
    g.fillStyle = CRUST
    g.beginPath()
    g.arc(-s * 0.45, -s * 0.35, s * 0.6, Math.PI, Math.PI * 1.9)
    g.arc(s * 0.45, -s * 0.35, s * 0.6, Math.PI * 1.1, 0)
    g.lineTo(s * 1.05, s)
    g.lineTo(-s * 1.05, s)
    g.closePath()
    g.fill()
    g.fillStyle = CRUMB
    g.beginPath()
    rrect(g, -s * 0.82, -s * 0.45, s * 1.64, s * 1.25, s * 0.35)
    g.fill()
  } else if (kind === 1) {
    g.fillStyle = '#fff8ec'
    g.beginPath()
    g.arc(0, 0, s, 0, Math.PI * 2)
    g.arc(s * 0.7, s * 0.3, s * 0.65, 0, Math.PI * 2)
    g.arc(-s * 0.55, s * 0.5, s * 0.6, 0, Math.PI * 2)
    g.fill()
    dot(g, s * 0.1, 0, s * 0.48, '#ffb43c')
    dot(g, -s * 0.05, -s * 0.15, s * 0.14, 'rgba(255,255,255,0.7)')
  } else {
    g.strokeStyle = '#ff9a3c'
    g.lineWidth = s * 0.55
    g.beginPath()
    g.arc(0, 0, s * 0.6, 0, Math.PI * 2)
    g.stroke()
  }
}

/** The pan in the middle of the disc, with a little shimmer of oil. */
export function pan(g: G, px: number, time: number) {
  g.save()
  g.rotate(0.6)
  g.fillStyle = '#3a3442'
  g.beginPath()
  rrect(g, -0.035, 0.2, 0.07, 0.26, 0.03)
  g.fill()
  g.restore()
  dot(g, 0, 0, 0.23, '#2f2a37')
  dot(g, 0, 0, 0.19, '#1d1a24')
  g.strokeStyle = 'rgba(255,196,107,0.22)'
  g.lineWidth = 2 * px
  g.beginPath()
  g.arc(0, 0, 0.21, -2.4, -1.2)
  g.stroke()
  // Sizzle: tiny bright specks that come and go.
  for (let i = 0; i < 5; i++) {
    const k = (time * 1.3 + i * 0.37) % 1
    const a = i * 2.4 + Math.floor(time * 1.3 + i * 0.37) * 1.7
    g.globalAlpha = 1 - k
    dot(g, Math.cos(a) * 0.11, Math.sin(a) * 0.11 - k * 0.03, 0.008, '#ffe7b8')
  }
  g.globalAlpha = 1
}

/**
 * A bowl seen from the side, sitting on the rim at angle `a`, its open side to the pan.
 * `full` is how many foods it holds so far.
 */
export function bowl(g: G, a: number, r: number, half: number, full: number) {
  const w = Math.sin(half) * r
  const d = w * 0.5
  g.save()
  g.translate(Math.cos(a) * r, Math.sin(a) * r)
  g.rotate(a - Math.PI / 2)
  // Food peeking over the rim.
  for (let i = 0; i < Math.min(full, 7); i++) {
    const x = ((i * 0.38) % 1.4 - 0.7) * w
    g.save()
    g.translate(x, -0.01 - (i > 3 ? 0.03 : 0))
    food(g, i % FOODS, 0.035)
    g.restore()
  }
  const grad = g.createLinearGradient(0, 0, 0, d)
  grad.addColorStop(0, '#fff3d6')
  grad.addColorStop(1, '#e8c99a')
  g.fillStyle = grad
  g.shadowColor = 'rgba(255,196,107,0.6)'
  g.shadowBlur = 14
  g.beginPath()
  g.moveTo(-w, 0)
  g.ellipse(0, 0, w, d, 0, Math.PI, 0, true)
  g.closePath()
  g.fill()
  g.shadowBlur = 0
  g.fillStyle = '#ffc46b'
  g.fillRect(-w * 0.86, d * 0.3, w * 1.72, d * 0.18)
  g.fillStyle = '#e8c99a'
  g.beginPath()
  rrect(g, -w * 0.3, d * 0.92, w * 0.6, d * 0.22, d * 0.08)
  g.fill()
  g.restore()
}
