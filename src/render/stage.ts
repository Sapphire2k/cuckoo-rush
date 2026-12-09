// The stage: one canvas. Between steps the clock is big in the middle; while you play, it hangs
// small at the top like a wall clock and the room fills the whole screen.

import type { Game } from '../core/game'
import { streak } from '../core/streak'
import { EVENTS } from '../core/events'
import { surprise } from '../games/surprise'
import { FLOW, GOLD, view } from '../games/types'
import { pick, t, clock } from '../i18n'
import { backdrop } from './backdrop'
import { drawRing } from './ring'
import { fx } from './fx'
import { dot } from './shapes'

const FONT = 'ui-rounded, "SF Pro Rounded", system-ui, sans-serif'
const ease = (k: number) => k * k * (3 - 2 * k)
const lerp = (a: number, b: number, k: number) => a + (b - a) * k

export class Stage {
  W = 0
  H = 0
  u = 1
  dpr = 1
  /** 0 = big clock in the middle, 1 = wall clock and full-screen room. */
  k = 0
  /** Fades the room in when the step changes. */
  cut = 0
  cx = 0
  cy = 0
  R = 0
  perch = 0
  private key = ''
  private last = 0

  constructor(private cv: HTMLCanvasElement, private g: CanvasRenderingContext2D) {}

  resize(W: number, H: number) {
    this.dpr = Math.min(2, window.devicePixelRatio || 1)
    Object.assign(this, { W, H, u: W / 2 })
    this.cv.width = Math.round(W * this.dpr)
    this.cv.height = Math.round(H * this.dpr)
    view.hh = H / W
  }

  /** Where the clock and the bird sit this frame. */
  private layout() {
    const { W, H } = this
    const heroR = Math.min(W * 0.43, H * 0.4)
    const wallR = Math.min(W * 0.13, H * 0.09)
    const wallPerch = wallR * 1.2
    const wallY = wallPerch * 0.72 + wallR + 4
    view.top = (wallY + wallR * 1.3 - H / 2) / this.u
    const e = ease(this.k)
    this.R = lerp(heroR, wallR, e)
    this.cx = W / 2
    this.cy = lerp(H / 2, wallY, e)
    this.perch = lerp(heroR * 0.62, wallPerch, e)
  }

  toScene(px: number, py: number): [number, number] {
    return [(px - this.W / 2) / this.u, (py - this.H / 2) / this.u]
  }

  draw(game: Game, time: number) {
    const dt = Math.min(0.05, time - this.last || 0)
    this.last = time
    const want = game.phase === 'play' ? 1 : 0
    this.k += (want - this.k) * Math.min(1, dt * 4.5)
    this.layout()
    const { g, W, H, u } = this
    g.setTransform(this.dpr, 0, 0, this.dpr, 0, 0)
    g.clearRect(0, 0, W, H)
    const [sx, sy] = fx.offset()
    const key = game.cur.key
    if (key !== this.key) [this.key, this.cut] = [key, 1]
    this.cut = Math.max(0, this.cut - dt * 2.5)

    // The room and the step's play.
    if (game.mini && this.k > 0.01) {
      g.save()
      g.translate(W / 2 + sx, H / 2 + sy)
      g.scale(u, u)
      g.globalAlpha = this.k
      backdrop(g, key, 1 / u, view.hh)
      game.mini.draw(g, 1 / u, time)
      surprise.draw(g, 1 / u, time)
      g.restore()
    }
    if (this.cut > 0) {
      g.fillStyle = `rgba(12,6,23,${this.cut})`
      g.fillRect(0, 0, W, H)
    }
    g.save()
    g.translate(W / 2 + sx, H / 2 + sy)
    g.scale(u, u)
    fx.drawSparks(g)
    g.restore()
    this.flowGlow(time)

    // The clock.
    g.save()
    g.translate(this.cx + sx, this.cy + sy)
    const R = this.R
    if (this.k > 0.01) {
      g.globalAlpha = this.k
      dot(g, 0, 0, R * 1.24, 'rgba(12,6,23,0.92)')
      g.strokeStyle = 'rgba(255,243,214,0.18)'
      g.lineWidth = 2
      g.stroke()
      g.globalAlpha = 1
    }
    drawRing(g, game, R, time, 1 + 0.8 * this.k)
    if (this.k < 0.99) this.face(game, R)
    g.restore()
    if (this.k > 0.5) this.badges(game)
    fx.drawWords(g, W / 2 + sx, H / 2 + sy, u)
  }

  /** Inside the big clock: the day, and today's event. */
  private face(game: Game, R: number) {
    const g = this.g
    const inner = R * 0.86
    g.globalAlpha = 1 - this.k
    const glow = g.createRadialGradient(0, 0, 0, 0, 0, inner)
    glow.addColorStop(0, 'rgba(60,32,92,0.55)')
    glow.addColorStop(1, 'rgba(24,12,40,0.2)')
    g.fillStyle = glow
    g.beginPath()
    g.arc(0, 0, inner, 0, Math.PI * 2)
    g.fill()
    if (game.phase === 'intro') {
      const i = EVENTS.findIndex((e) => e.key === game.event.key)
      g.textAlign = 'center'
      g.fillStyle = '#fff3d6'
      g.font = `800 ${Math.round(R * 0.19)}px ${FONT}`
      g.fillText(pick('days', game.day), 0, -R * 0.12)
      g.font = `600 ${Math.round(R * 0.08)}px ${FONT}`
      g.fillStyle = 'rgba(255,243,214,0.6)'
      g.fillText(`${t('arriveBy')} ${clock(0)}`, 0, R * 0.02)
      g.font = `700 ${Math.round(R * 0.1)}px ${FONT}`
      g.fillStyle = GOLD
      g.fillText(`${game.event.icon} ${pick('events', i)}`, 0, R * 0.24)
      g.font = `500 ${Math.round(R * 0.068)}px ${FONT}`
      g.fillStyle = 'rgba(255,243,214,0.75)'
      g.fillText(pick('eventLines', i), 0, R * 0.38)
    }
    g.globalAlpha = 1
  }

  /** Beside the wall clock: today's event on the left, the streak on the right. */
  private badges(game: Game) {
    const { g, W } = this
    const y = this.cy
    g.globalAlpha = (this.k - 0.5) * 2
    g.textBaseline = 'middle'
    g.textAlign = 'center'
    // Getting dressed pins today's outfit card in that corner instead.
    if (game.cur.key !== 'dress') {
      g.font = `600 22px ${FONT}`
      g.fillStyle = '#fff3d6'
      g.fillText(game.event.icon, W * 0.13, y - 8)
      g.font = `600 11px ${FONT}`
      g.fillStyle = 'rgba(255,243,214,0.6)'
      g.fillText(pick('events', EVENTS.findIndex((e) => e.key === game.event.key)), W * 0.13, y + 16)
    }
    const n = streak.chain
    g.fillStyle = n >= 10 ? FLOW : n >= 5 ? GOLD : '#fff3d6'
    g.font = `800 ${n >= 5 ? 26 : 22}px ${FONT}`
    g.fillText(`×${n}`, W * 0.87, y - 8)
    g.font = `600 11px ${FONT}`
    g.fillStyle = streak.flow > 0 ? FLOW : 'rgba(255,243,214,0.6)'
    g.fillText(streak.flow > 0 ? t('flowOn') : t('streak'), W * 0.87, y + 16)
    g.globalAlpha = 1
    g.textBaseline = 'alphabetic'
  }

  /** Flow: the edges of the screen glow, and a ring around the clock counts down. */
  private flowGlow(time: number) {
    if (streak.flow <= 0) return
    const { g, W, H } = this
    const f = Math.min(1, streak.flow / 0.6) * (0.85 + Math.sin(time * 4) * 0.15)
    const v = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.max(W, H) * 0.75)
    v.addColorStop(0, 'rgba(143,233,255,0)')
    v.addColorStop(1, `rgba(143,233,255,${0.22 * f})`)
    g.fillStyle = v
    g.fillRect(0, 0, W, H)
    g.save()
    g.translate(this.cx, this.cy)
    g.strokeStyle = FLOW
    g.shadowColor = FLOW
    g.shadowBlur = 12
    g.lineWidth = 4
    g.lineCap = 'round'
    g.beginPath()
    g.arc(0, 0, this.R * 1.36, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * streak.flow) / streak.flowMax)
    g.stroke()
    g.restore()
  }
}
