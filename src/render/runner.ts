// The little cuckoo drawn on the canvas for the commute, with its ride.

import type { RideKey } from '../games/types'
import { rrect } from './shapes'

const INK = '#141218'

export function drawRunner(g: CanvasRenderingContext2D, x: number, y: number, s: number, ride: RideKey, hurt: boolean) {
  g.save()
  g.translate(x, y)
  // Ride under or behind the bird.
  if (ride === 'rocket') {
    g.fillStyle = '#ffc46b'
    g.beginPath()
    g.moveTo(-s * 0.9, -s * 0.25)
    g.lineTo(-s * (1.6 + Math.random() * 0.5), 0)
    g.lineTo(-s * 0.9, s * 0.25)
    g.fill()
  } else if (ride === 'bike') {
    g.strokeStyle = '#fff3d6'
    g.lineWidth = s * 0.12
    for (const dx of [-0.6, 0.6]) {
      g.beginPath()
      g.arc(dx * s, s * 0.95, s * 0.34, 0, Math.PI * 2)
      g.stroke()
    }
  } else if (ride === 'taxi') {
    g.fillStyle = '#ffc46b'
    g.beginPath()
    rrect(g, -s * 1.3, s * 0.35, s * 2.6, s * 0.8, s * 0.35)
    g.fill()
    g.fillStyle = INK
    for (const dx of [-0.75, 0.75]) {
      g.beginPath()
      g.arc(dx * s, s * 1.15, s * 0.24, 0, Math.PI * 2)
      g.fill()
    }
  }
  // Body, face, eyes, beak, cheeks: the logo cuckoo, made small.
  g.fillStyle = '#2b2930'
  g.strokeStyle = INK
  g.lineWidth = s * 0.1
  g.beginPath()
  g.arc(0, 0, s, 0, Math.PI * 2)
  g.fill()
  g.stroke()
  g.beginPath()
  g.moveTo(-s * 0.35, -s * 0.95)
  g.quadraticCurveTo(-s * 0.1, -s * 1.6, s * 0.1, -s * 0.95)
  g.fill()
  g.fillStyle = '#eedfc6'
  g.beginPath()
  g.ellipse(s * 0.12, s * 0.12, s * 0.7, s * 0.62, 0, 0, Math.PI * 2)
  g.fill()
  g.fillStyle = INK
  for (const dx of [-0.12, 0.42]) {
    g.beginPath()
    if (hurt) g.rect(dx * s - s * 0.12, -s * 0.02, s * 0.24, s * 0.07)
    else g.arc(dx * s, 0, s * 0.13, 0, Math.PI * 2)
    g.fill()
  }
  g.fillStyle = '#ff8a2a'
  g.beginPath()
  g.moveTo(s * 0.05, s * 0.2)
  g.lineTo(s * 0.3, s * 0.2)
  g.lineTo(s * 0.17, s * 0.42)
  g.closePath()
  g.fill()
  g.fillStyle = 'rgba(255,143,166,0.75)'
  for (const dx of [-0.35, 0.68]) {
    g.beginPath()
    g.ellipse(dx * s, s * 0.28, s * 0.13, s * 0.08, 0, 0, Math.PI * 2)
    g.fill()
  }
  g.restore()
}
