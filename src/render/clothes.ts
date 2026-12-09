// Get-dressed props: a T-shirt, trousers, a sneaker, and the little figure wearing today's pick.
// Each piece is drawn around (0, 0) at size `s` (about half its width), in disc units.

import { dot, rrect } from './shapes'

type G = CanvasRenderingContext2D
const EDGE = 'rgba(20,10,30,0.35)'

function poly(g: G, s: number, pts: number[]) {
  g.beginPath()
  g.moveTo(pts[0] * s, pts[1] * s)
  for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i] * s, pts[i + 1] * s)
}

function finish(g: G, color: string, px: number) {
  g.fillStyle = color
  g.fill()
  g.strokeStyle = EDGE
  g.lineWidth = 1.2 * px
  g.stroke()
}

export function shirt(g: G, s: number, color: string, px: number) {
  poly(g, s, [0.3, -0.6, 0.9, -0.4, 1.15, -0.05, 0.75, 0.12, 0.62, -0.08, 0.62, 0.72, -0.62, 0.72, -0.62, -0.08, -0.75, 0.12, -1.15, -0.05, -0.9, -0.4, -0.3, -0.6])
  g.quadraticCurveTo(0, -0.28 * s, 0.3 * s, -0.6 * s)
  g.closePath()
  finish(g, color, px)
}

export function pants(g: G, s: number, color: string, px: number) {
  poly(g, s, [-0.6, -0.72, 0.6, -0.72, 0.72, 0.8, 0.14, 0.8, 0, -0.1, -0.14, 0.8, -0.72, 0.8])
  g.closePath()
  finish(g, color, px)
  g.fillStyle = EDGE
  g.fillRect(-0.6 * s, -0.72 * s, 1.2 * s, 0.16 * s)
}

export function shoe(g: G, s: number, color: string, px: number) {
  poly(g, s, [-0.85, 0.28, -0.75, -0.35, -0.2, -0.4, 0.25, -0.05, 0.8, 0.02, 0.92, 0.28])
  g.closePath()
  finish(g, color, px)
  g.fillStyle = '#fff3d6'
  g.beginPath()
  rrect(g, -0.9 * s, 0.24 * s, 1.86 * s, 0.2 * s, 0.08 * s)
  g.fill()
}

export const PIECES = [shirt, pants, shoe]

/** A hanger hook above a piece, so the rails read as a wardrobe. */
export function hook(g: G, s: number, px: number) {
  g.strokeStyle = 'rgba(255,243,214,0.55)'
  g.lineWidth = 1.5 * px
  g.beginPath()
  g.moveTo(-0.7 * s, -0.55 * s)
  g.lineTo(0, -0.95 * s)
  g.lineTo(0.7 * s, -0.55 * s)
  g.moveTo(0, -0.95 * s)
  g.arc(0, -1.12 * s, 0.17 * s, Math.PI / 2, -Math.PI * 0.9, true)
  g.stroke()
}

/** The figure in the middle: faint where a piece is still to find, solid once it's on. */
export function figure(g: G, outfit: string[], on: boolean[], px: number) {
  dot(g, 0, -0.205, 0.05, '#fff3d6')
  const place: [number, number, number][] = [
    [0, -0.08, 0.085],
    [0, 0.075, 0.075],
    [0, 0.175, 0.04],
  ]
  for (let i = 2; i >= 0; i--) {
    g.globalAlpha = on[i] ? 1 : 0.32
    const [x, y, s] = place[i]
    if (i === 2) {
      for (const d of [-1, 1]) {
        g.save()
        g.translate(d * 0.045, y)
        g.scale(d, 1)
        shoe(g, s, outfit[2], px)
        g.restore()
      }
      continue
    }
    g.save()
    g.translate(x, y)
    PIECES[i](g, s, outfit[i], px)
    g.restore()
  }
  g.globalAlpha = 1
}
