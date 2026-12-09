// Commute props: the round road, oncoming cars, green lights, and the town in the middle.
// Disc units throughout.

import { dot, rrect } from './shapes'

type G = CanvasRenderingContext2D

export const ROAD_IN = 0.37
export const ROAD_OUT = 0.91

/** Asphalt ring with curbs and a dashed center line that rolls as you go. */
export function road(g: G, px: number, roll: number) {
  g.fillStyle = 'rgba(30,26,40,0.85)'
  g.beginPath()
  g.arc(0, 0, ROAD_OUT, 0, Math.PI * 2)
  g.arc(0, 0, ROAD_IN, 0, Math.PI * 2, true)
  g.fill()
  g.strokeStyle = 'rgba(255,243,214,0.22)'
  g.lineWidth = 2 * px
  for (const r of [ROAD_IN, ROAD_OUT]) {
    g.beginPath()
    g.arc(0, 0, r, 0, Math.PI * 2)
    g.stroke()
  }
  g.strokeStyle = 'rgba(255,196,107,0.45)'
  g.lineWidth = 2.5 * px
  g.setLineDash([12 * px, 12 * px])
  g.lineDashOffset = -roll * 60
  g.beginPath()
  g.arc(0, 0, (ROAD_IN + ROAD_OUT) / 2, 0, Math.PI * 2)
  g.stroke()
  g.setLineDash([])
}

/** A car seen from above, nose along +x. */
export function car(g: G, s: number, color: string) {
  g.shadowColor = color
  g.shadowBlur = 10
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

/** A traffic light, standing up, showing green. */
export function signal(g: G, s: number, px: number, color: string) {
  g.fillStyle = '#8f88a0'
  g.fillRect(-s * 0.12, s * 1.1, s * 0.24, s * 0.9)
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
  g.shadowBlur = 12
  dot(g, 0, s * 0.68, s * 0.3, color)
  g.shadowBlur = 0
}

const TOWN: [number, number, number][] = [
  [-0.27, 0.11, 0.2],
  [-0.15, 0.09, 0.3],
  [-0.05, 0.13, 0.42],
  [0.09, 0.1, 0.26],
  [0.2, 0.1, 0.18],
]
const BASE = 0.17

/** The town inside the road. Windows light up as you get closer; the tall one is where you're going. */
export function town(g: G, px: number, dist: number, time: number) {
  g.save()
  g.beginPath()
  g.arc(0, 0, ROAD_IN - 0.02, 0, Math.PI * 2)
  g.clip()
  g.fillStyle = 'rgba(255,154,60,0.06)'
  g.fillRect(-0.4, BASE, 0.8, 0.3)
  TOWN.forEach(([x, w, h], b) => {
    const goal = b === 2
    g.fillStyle = goal ? '#3b3046' : '#2c2736'
    g.fillRect(x - w / 2, BASE - h, w, h)
    const cols = w > 0.1 ? 3 : 2
    for (let row = 0; row * 0.05 + 0.05 < h - 0.02; row++) {
      for (let c = 0; c < cols; c++) {
        const seed = (Math.sin(b * 91 + row * 13 + c * 7) * 4375.5) % 1
        const lit = Math.abs(seed) < dist * 0.9 + 0.1
        g.fillStyle = lit ? 'rgba(255,196,107,0.85)' : 'rgba(255,243,214,0.08)'
        const cx = x - w / 2 + (w / (cols + 1)) * (c + 1)
        g.fillRect(cx - 0.009, BASE - h + 0.03 + row * 0.05, 0.018, 0.022)
      }
    }
  })
  // The door of the tall one: it glows when you're nearly there.
  const near = Math.max(0, (dist - 0.7) / 0.3)
  g.shadowColor = '#ff9a3c'
  g.shadowBlur = near * (14 + Math.sin(time * 6) * 4)
  g.fillStyle = near > 0 ? '#ff9a3c' : 'rgba(255,154,60,0.4)'
  g.beginPath()
  rrect(g, -0.05 - 0.022, BASE - 0.055, 0.044, 0.055, [0.022, 0.022, 0, 0])
  g.fill()
  g.shadowBlur = 0
  g.strokeStyle = 'rgba(255,243,214,0.2)'
  g.lineWidth = px
  g.beginPath()
  g.moveTo(-0.4, BASE)
  g.lineTo(0.4, BASE)
  g.stroke()
  g.restore()
}
