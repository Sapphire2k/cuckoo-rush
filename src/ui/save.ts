// Your week: best stars per day, kept on this device.

const KEY = 'dot:week'

export function loadBest(): number[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    return Array.from({ length: 5 }, (_, i) => (typeof v[i] === 'number' ? v[i] : -1))
  } catch {
    return [-1, -1, -1, -1, -1]
  }
}

export function saveStars(day: number, stars: number) {
  const best = loadBest()
  best[day] = Math.max(best[day], stars)
  localStorage.setItem(KEY, JSON.stringify(best))
}

/** A day opens once the day before has at least one star. Monday is always open. */
export function isOpen(best: number[], day: number) {
  return day === 0 || best[day - 1] >= 1
}
