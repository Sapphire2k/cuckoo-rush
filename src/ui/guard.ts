// Safety nets for phones: show any error on screen, and keep Safari from zooming or scrolling.

/** Puts the error on screen so a phone screenshot shows what went wrong. */
export function report(err: unknown) {
  const box = document.createElement('pre')
  box.className = 'crash'
  box.textContent = String(err instanceof Error ? `${err.message}\n${err.stack ?? ''}` : err).slice(0, 600)
  box.onclick = () => box.remove()
  document.body.append(box)
}
addEventListener('error', (e) => report(e.error ?? e.message))
addEventListener('unhandledrejection', (e) => report(e.reason))

/** iOS Safari: no double-tap zoom, no pinch, no page scroll while playing. */
export function guardTouch(stage: HTMLElement) {
  const stop = (e: Event) => e.preventDefault()
  stage.addEventListener('touchstart', stop, { passive: false })
  stage.addEventListener('touchmove', stop, { passive: false })
  document.addEventListener('dblclick', stop, { passive: false })
  document.addEventListener('gesturestart', stop, { passive: false })
}
