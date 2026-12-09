// The room each step happens in, drawn across the whole stage behind the play.
// Kept dim so the things you tap stay the brightest thing on screen.

import type { StepKey } from '../core/plan'
import { rrect } from './shapes'

type G = CanvasRenderingContext2D

function wash(g: G, px: number, hh: number) {
  tiles(g, px, hh, 'rgba(111,227,212,0.06)', 0.3)
  // The mirror, misted at the edges, with the lamp above it.
  const grad = g.createRadialGradient(0, -hh * 0.2, 0.1, 0, -hh * 0.2, 1)
  grad.addColorStop(0, 'rgba(143,233,255,0.12)')
  grad.addColorStop(1, 'rgba(143,233,255,0.02)')
  g.fillStyle = grad
  g.strokeStyle = 'rgba(255,243,214,0.12)'
  g.lineWidth = 3 * px
  g.beginPath()
  rrect(g, -0.72, -hh * 0.75, 1.44, hh * 1.1, 0.5)
  g.fill()
  g.stroke()
  sink(g, px, hh)
}

function sink(g: G, px: number, hh: number) {
  g.fillStyle = 'rgba(255,243,214,0.08)'
  g.beginPath()
  g.ellipse(0, hh - 0.05, 0.85, 0.22, 0, Math.PI, 0)
  g.fill()
  g.strokeStyle = 'rgba(255,243,214,0.12)'
  g.lineWidth = 2 * px
  g.stroke()
}

function tiles(g: G, px: number, hh: number, color: string, size: number) {
  g.strokeStyle = color
  g.lineWidth = 1.5 * px
  g.beginPath()
  for (let x = -1.2; x <= 1.2; x += size) {
    g.moveTo(x, -hh - 0.2)
    g.lineTo(x, hh + 0.2)
  }
  for (let y = -hh; y <= hh + 0.2; y += size) {
    g.moveTo(-1.2, y)
    g.lineTo(1.2, y)
  }
  g.stroke()
}

function kitchen(g: G, px: number, hh: number) {
  const wall = g.createLinearGradient(0, -hh, 0, hh)
  wall.addColorStop(0, 'rgba(255,154,60,0.08)')
  wall.addColorStop(1, 'rgba(255,196,107,0.02)')
  g.fillStyle = wall
  g.fillRect(-1.2, -hh - 0.2, 2.4, hh * 2 + 0.4)
  // A window with the sun coming up.
  g.save()
  // Left of the pan, so its handle and the flips stay clear of it.
  g.translate(-0.64, hh * 0.3)
  g.fillStyle = 'rgba(255,196,107,0.1)'
  g.beginPath()
  rrect(g, -0.26, -0.22, 0.52, 0.44, 0.04)
  g.fill()
  g.fillStyle = 'rgba(255,196,107,0.35)'
  g.beginPath()
  g.arc(0, 0.2, 0.13, Math.PI, 0)
  g.fill()
  g.strokeStyle = 'rgba(255,243,214,0.18)'
  g.lineWidth = 3 * px
  g.strokeRect(-0.26, -0.22, 0.52, 0.44)
  g.beginPath()
  g.moveTo(0, -0.22)
  g.lineTo(0, 0.22)
  g.stroke()
  g.restore()
  // The counter.
  g.fillStyle = 'rgba(201,134,74,0.16)'
  g.fillRect(-1.2, hh - 0.14, 2.4, 0.4)
  g.fillStyle = 'rgba(255,243,214,0.12)'
  g.fillRect(-1.2, hh - 0.14, 2.4, 0.02)
}

function bathroom(g: G, px: number, hh: number) {
  tiles(g, px, hh, 'rgba(185,163,255,0.07)', 0.24)
  const light = g.createRadialGradient(0, -hh, 0.05, 0, -hh, hh * 1.6)
  light.addColorStop(0, 'rgba(185,163,255,0.12)')
  light.addColorStop(1, 'rgba(185,163,255,0)')
  g.fillStyle = light
  g.fillRect(-1.2, -hh - 0.2, 2.4, hh * 2 + 0.4)
}

function bedroom(g: G, px: number, hh: number) {
  // Wardrobe doors left and right, a warm lamp from above.
  g.fillStyle = 'rgba(201,134,74,0.07)'
  g.fillRect(-1.2, -hh - 0.2, 2.4, hh * 2 + 0.4)
  g.strokeStyle = 'rgba(255,196,107,0.08)'
  g.lineWidth = 2 * px
  for (const x of [-0.6, 0.6]) {
    g.beginPath()
    g.moveTo(x, -hh - 0.2)
    g.lineTo(x, hh + 0.2)
    g.stroke()
  }
  const lamp = g.createRadialGradient(0, -hh * 0.3, 0.05, 0, -hh * 0.3, 1.3)
  lamp.addColorStop(0, 'rgba(255,148,184,0.1)')
  lamp.addColorStop(1, 'rgba(255,148,184,0)')
  g.fillStyle = lamp
  g.fillRect(-1.2, -hh - 0.2, 2.4, hh * 2 + 0.4)
}

function street(g: G, _px: number, hh: number) {
  const sky = g.createLinearGradient(0, -hh, 0, hh)
  sky.addColorStop(0, 'rgba(255,154,60,0.14)')
  sky.addColorStop(1, 'rgba(60,32,92,0.1)')
  g.fillStyle = sky
  g.fillRect(-1.2, -hh - 0.2, 2.4, hh * 2 + 0.4)
}

const ROOMS: Record<StepKey, (g: G, px: number, hh: number) => void> = {
  wash,
  breakfast: kitchen,
  toilet: bathroom,
  dress: bedroom,
  commute: street,
}

export function backdrop(g: G, key: StepKey, px: number, hh: number) {
  ROOMS[key](g, px, hh)
}
