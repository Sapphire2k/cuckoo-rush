// Commute props, seen from above: the road, cars, green lights, coffee, rain, and the office.
// Scene units throughout.

import { dot, rrect } from './shapes'

type G = CanvasRenderingContext2D

export const LANES = [-0.5, 0, 0.5]
const EDGE = 0.78

/** The road scrolls toward you; `roll` is how far you've gone. */
export function road(g: G, px: number, roll: number, hh: number) {
  // Sidewalks with trees and lamps going by.
  g.fillStyle = 'rgba(70,56,92,0.55)'
  g.fillRect(-1.2, -hh - 0.2, 1.2 - EDGE, hh * 2 + 0.4)
  g.fillRect(EDGE, -hh - 0.2, 1.2 - EDGE, hh * 2 + 0.4)
  g.fillStyle = 'rgba(24,20,34,0.92)'
  g.fillRect(-EDGE, -hh - 0.2, EDGE * 2, hh * 2 + 0.4)
  const step = 0.9
  for (let y = -hh - step + ((roll * 1.0) % step); y < hh + step; y += step) {
    for (const side of [-1, 1]) {
      const x = side * 0.9
      dot(g, x, y, 0.075, 'rgba(126,224,161,0.35)')
      dot(g, x - 0.02, y - 0.02, 0.045, 'rgba(126,224,161,0.5)')
      dot(g, x, y + step / 2, 0.022, 'rgba(255,196,107,0.8)')
    }
  }
  g.strokeStyle = 'rgba(255,243,214,0.3)'
  g.lineWidth = 3 * px
  for (const x of [-EDGE, EDGE]) {
    g.beginPath()
    g.moveTo(x, -hh - 0.2)
    g.lineTo(x, hh + 0.2)
    g.stroke()
  }
  g.strokeStyle = 'rgba(255,196,107,0.45)'
  g.setLineDash([22 * px, 22 * px])
  g.lineDashOffset = -roll * (44 * px) * 6
  for (const x of [-0.25, 0.25]) {
    g.beginPath()
    g.moveTo(x, -hh - 0.2)
    g.lineTo(x, hh + 0.2)
    g.stroke()
  }
  g.setLineDash([])
}

/** A car seen from above, nose along +x. */
export function car(g: G, s: number, color: string) {
  g.shadowColor = color
  g.shadowBlur = 12
  g.fillStyle = color
  g.beginPath()
  rrect(g, -s, -s * 0.55, s * 2, s * 1.1, s * 0.35)
  g.fill()
  g.shadowBlur = 0
  g.fillStyle = 'rgba(20,16,30,0.7)'
  g.beginPath()
  rrect(g, s * 0.15, -s * 0.42, s * 0.42, s * 0.84, s * 0.15)
  g.fill()
  g.beginPath()
  rrect(g, -s * 0.78, -s * 0.38, s * 0.3, s * 0.76, s * 0.12)
  g.fill()
  dot(g, s * 0.92, -s * 0.34, s * 0.12, '#fff3d6')
  dot(g, s * 0.92, s * 0.34, s * 0.12, '#fff3d6')
}

/** A traffic light showing green. */
export function signal(g: G, s: number, px: number, color: string) {
  g.fillStyle = '#26222f'
  g.beginPath()
  rrect(g, -s * 0.5, -s * 1.3, s, s * 2.5, s * 0.3)
  g.fill()
  g.strokeStyle = 'rgba(255,243,214,0.3)'
  g.lineWidth = px
  g.stroke()
  dot(g, 0, -s * 0.78, s * 0.28, 'rgba(255,111,142,0.25)')
  dot(g, 0, -s * 0.05, s * 0.28, 'rgba(255,196,107,0.25)')
  g.shadowColor = color
  g.shadowBlur = 14
  dot(g, 0, s * 0.68, s * 0.3, color)
  g.shadowBlur = 0
}

/** A take-away coffee, the little treat on the way. */
export function cup(g: G, s: number, px: number, time: number) {
  g.shadowColor = '#ffd75e'
  g.shadowBlur = 16
  g.fillStyle = '#fff3d6'
  g.beginPath()
  g.moveTo(-s * 0.6, -s * 0.7)
  g.lineTo(s * 0.6, -s * 0.7)
  g.lineTo(s * 0.45, s * 0.8)
  g.lineTo(-s * 0.45, s * 0.8)
  g.closePath()
  g.fill()
  g.shadowBlur = 0
  g.fillStyle = '#c9864a'
  g.fillRect(-s * 0.55, -s * 0.1, s * 1.1, s * 0.4)
  g.fillStyle = '#ffd75e'
  g.beginPath()
  rrect(g, -s * 0.7, -s * 0.95, s * 1.4, s * 0.3, s * 0.1)
  g.fill()
  g.strokeStyle = 'rgba(255,243,214,0.5)'
  g.lineWidth = 2 * px
  g.beginPath()
  g.moveTo(-s * 0.15, -s * 1.15)
  g.quadraticCurveTo(-s * 0.4, -s * 1.4 + Math.sin(time * 4) * s * 0.1, -s * 0.1, -s * 1.7)
  g.stroke()
}

/** The office at the end of the road. `near` 0..1 lights it up. */
export function office(g: G, px: number, y: number, near: number, time: number) {
  g.fillStyle = '#3b3046'
  g.fillRect(-0.62, y - 0.9, 1.24, 0.9)
  g.fillStyle = '#2c2736'
  g.fillRect(-0.62, y - 0.98, 1.24, 0.08)
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 6; c++) {
      const lit = Math.abs(Math.sin(r * 13 + c * 7) * 4375.5) % 1 < near * 0.9 + 0.1
      g.fillStyle = lit ? 'rgba(255,196,107,0.85)' : 'rgba(255,243,214,0.08)'
      g.fillRect(-0.52 + c * 0.18, y - 0.82 + r * 0.16, 0.08, 0.08)
    }
  }
  g.shadowColor = '#ff9a3c'
  g.shadowBlur = near * (18 + Math.sin(time * 6) * 5)
  g.fillStyle = '#ff9a3c'
  g.beginPath()
  rrect(g, -0.1, y - 0.2, 0.2, 0.2, [0.1, 0.1, 0, 0])
  g.fill()
  g.shadowBlur = 0
  g.strokeStyle = 'rgba(255,243,214,0.2)'
  g.lineWidth = 2 * px
  g.strokeRect(-0.62, y - 0.98, 1.24, 0.98)
}

/** Rain: slanted streaks over everything. */
export function rain(g: G, px: number, time: number, hh: number) {
  g.strokeStyle = 'rgba(143,233,255,0.25)'
  g.lineWidth = 1.5 * px
  g.beginPath()
  for (let i = 0; i < 40; i++) {
    const x = ((i * 0.618) % 1) * 2.4 - 1.2
    const y = ((((i * 0.371 + time * 1.6) % 1) + 1) % 1) * (hh * 2 + 0.4) - hh - 0.2
    g.moveTo(x, y)
    g.lineTo(x - 0.03, y + 0.1)
  }
  g.stroke()
}
