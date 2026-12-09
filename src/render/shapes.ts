// Path helpers that work on every browser we target.
// `ctx.roundRect` only exists from Safari 16, and older iPhones froze on it.

type G = CanvasRenderingContext2D

/** Adds a rounded rectangle to the current path. `r` is one radius or [tl, tr, br, bl]. */
export function rrect(g: G, x: number, y: number, w: number, h: number, r: number | number[]) {
  const [tl, tr, br, bl] = (Array.isArray(r) ? r : [r, r, r, r]).map((v) => Math.max(0, Math.min(v, w / 2, h / 2)))
  g.moveTo(x + tl, y)
  g.lineTo(x + w - tr, y)
  g.arcTo(x + w, y, x + w, y + tr, tr)
  g.lineTo(x + w, y + h - br)
  g.arcTo(x + w, y + h, x + w - br, y + h, br)
  g.lineTo(x + bl, y + h)
  g.arcTo(x, y + h, x, y + h - bl, bl)
  g.lineTo(x, y + tl)
  g.arcTo(x, y, x + tl, y, tl)
  g.closePath()
}

/** Fills a circle. */
export function dot(g: G, x: number, y: number, r: number, color: string) {
  g.fillStyle = color
  g.beginPath()
  g.arc(x, y, r, 0, Math.PI * 2)
  g.fill()
}
