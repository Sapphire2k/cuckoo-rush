// What makes each morning a little different: one event for the day, and a roll of
// the dice for each step (easy, normal or tricky).

export type EventKey = 'calm' | 'sunny' | 'rain' | 'overslept' | 'coffee' | 'cat' | 'sale' | 'lucky'

export interface DayEvent {
  key: EventKey
  icon: string
  /** The alarm went off this many minutes late. */
  lateStart: number
  /** Seconds of Flow you start the morning with. */
  flow: number
  /** Rides cost this much of their price. */
  rideCost: number
}

export const EVENTS: DayEvent[] = [
  { key: 'calm', icon: '🌤', lateStart: 0, flow: 0, rideCost: 1 },
  { key: 'sunny', icon: '☀️', lateStart: 0, flow: 0, rideCost: 1 },
  { key: 'rain', icon: '🌧', lateStart: 0, flow: 0, rideCost: 1 },
  { key: 'overslept', icon: '😴', lateStart: 4, flow: 0, rideCost: 1 },
  { key: 'coffee', icon: '☕', lateStart: 0, flow: 7, rideCost: 1 },
  { key: 'cat', icon: '🐈', lateStart: 0, flow: 0, rideCost: 1 },
  { key: 'sale', icon: '🚕', lateStart: 0, flow: 0, rideCost: 0.5 },
  { key: 'lucky', icon: '🍀', lateStart: 0, flow: 0, rideCost: 1 },
]

/** Monday stays kind; from Tuesday on anything can happen. */
export function rollEvent(day: number): DayEvent {
  const pool = day === 0 ? EVENTS.filter((e) => ['calm', 'sunny', 'coffee', 'lucky'].includes(e.key)) : EVENTS
  return pool[Math.floor(Math.random() * pool.length)]
}

/** Later days lean tricky. */
export function rollSpice(day: number): number {
  const r = Math.random()
  if (r < 0.22 - day * 0.02) return 0.85
  if (r > 0.78 - day * 0.05) return 1.2
  return 1
}
