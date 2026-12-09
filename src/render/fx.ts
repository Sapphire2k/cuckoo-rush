// Small feedback: sparks, floating words, a short shake. Positions use the disc's units
// (center 0,0, radius 1) so mini-games can drop them where things happen.

export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches

interface Spark {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  max: number
  size: number
  color: string
}
interface Word {
  x: number
  y: number
  text: string
  color: string
  life: number
}

export class Fx {
  sparks: Spark[] = []
  words: Word[] = []
  shakeLeft = 0
  shakePower = 0

  burst(x: number, y: number, color: string, n = 12, speed = 0.9) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2
      const v = speed * (0.4 + Math.random() * 0.6)
      const max = 0.45 + Math.random() * 0.35
      this.sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: max, max, size: 0.012 + Math.random() * 0.02, color })
    }
  }

  say(x: number, y: number, text: string, color = '#fff3d6') {
    this.words.push({ x, y, text, color, life: 1 })
  }

  shake(power = 6) {
    if (calm) return
    this.shakeLeft = 0.25
    this.shakePower = power
  }

  /** Pixel offset for the stage this frame. */
  offset(): [number, number] {
    if (this.shakeLeft <= 0) return [0, 0]
    const p = this.shakePower * (this.shakeLeft / 0.25)
    return [(Math.random() - 0.5) * p, (Math.random() - 0.5) * p]
  }

  update(dt: number) {
    this.shakeLeft -= dt
    for (const s of this.sparks) {
      s.x += s.vx * dt
      s.y += s.vy * dt
      s.vx *= 0.92
      s.vy = s.vy * 0.92 + 0.6 * dt
      s.life -= dt
    }
    this.sparks = this.sparks.filter((s) => s.life > 0)
    for (const w of this.words) {
      w.y -= 0.22 * dt
      w.life -= dt * 0.9
    }
    this.words = this.words.filter((w) => w.life > 0)
  }

  /** Draws in disc units: call inside the disc transform. */
  drawSparks(g: CanvasRenderingContext2D) {
    for (const s of this.sparks) {
      g.globalAlpha = Math.max(0, s.life / s.max)
      g.fillStyle = s.color
      g.beginPath()
      g.arc(s.x, s.y, s.size, 0, Math.PI * 2)
      g.fill()
    }
    g.globalAlpha = 1
  }

  /** Draws in pixels: words stay crisp at any size. */
  drawWords(g: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.font = `700 ${Math.round(r * 0.11)}px ui-rounded, "SF Pro Rounded", system-ui, sans-serif`
    for (const w of this.words) {
      const k = Math.min(1, w.life * 3)
      g.globalAlpha = k
      g.fillStyle = w.color
      g.fillText(w.text, cx + w.x * r, cy + w.y * r)
    }
    g.globalAlpha = 1
  }
}

export const fx = new Fx()
