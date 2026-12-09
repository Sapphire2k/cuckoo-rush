// The morning as a plan laid backward from the arrival time.
// All times are game minutes, with the arrival at 0 and the alarm at START.

export type StepKey = 'wash' | 'breakfast' | 'toilet' | 'dress' | 'commute'
export type Result = 'perfect' | 'done' | 'late'

export interface Step {
  key: StepKey
  /** Minutes in the plan. For the commute, the ride you chose. */
  plan: number
  /** The commute can never be squeezed. */
  fixed: boolean
  /** Minutes the step has right now, after squeezing or a delay. */
  len: number
  start: number | null
  end: number | null
  result: Result | null
}

export const PLAN: [StepKey, number][] = [
  ['wash', 5],
  ['breakfast', 10],
  ['toilet', 10],
  ['dress', 10],
  ['commute', 30],
]
export const START = -65
/** Minutes after the arrival the clock face still shows (the red zone). */
export const LATE_ZONE = 15
/** One full turn of the clock. */
export const SPAN = -START + LATE_ZONE
/** A squeezed step keeps at least half of its plan. */
export const FLOOR = 0.5
export const DELAY = 5

export function makeSteps(): Step[] {
  return PLAN.map(([key, m]) => ({ key, plan: m, fixed: key === 'commute', len: m, start: null, end: null, result: null }))
}

const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0)

/**
 * Squeezes the steps after `idx` so the morning still ends by 0 when it can.
 * Each flexible step gives time in proportion to its plan, down to the floor.
 * `curEnd` is when the current step will end. Returns the projected arrival.
 */
export function rebalance(steps: Step[], idx: number, curEnd: number): number {
  const future = steps.slice(idx + 1)
  for (const s of future) s.len = s.plan
  const over = curEnd + sum(future.map((s) => s.len))
  const flex = future.filter((s) => !s.fixed)
  const room = sum(flex.map((s) => s.plan * (1 - FLOOR)))
  if (over > 0 && room > 0) {
    const take = Math.min(over, room)
    for (const s of flex) s.len = s.plan - (take * s.plan * (1 - FLOOR)) / room
  }
  return curEnd + sum(future.map((s) => s.len))
}

/** How much of its plan a step keeps (1 = untouched, 0.5 = squeezed to the floor). */
export const ratio = (s: Step) => s.len / s.plan

/** Clock-face angle of a game minute: radians clockwise from 12 o'clock (the arrival). */
export const angleOf = (t: number) => (t / SPAN) * Math.PI * 2

export type Finish = 'onTheDot' | 'early' | 'late'

/** Late by a whole minute or more is late; up to 2 minutes early is "on the dot". */
export function finishKind(arrival: number): Finish {
  const m = Math.round(arrival)
  if (m >= 1) return 'late'
  return m >= -2 ? 'onTheDot' : 'early'
}

/** How a finished step went, from when it ended. A step you delayed can't be perfect. */
export function resultOf(s: Step, now: number, delayed: boolean): Result {
  if (s.key === 'commute') return 'done'
  const left = (s.start! + s.len - now) / s.len
  return left < 0 ? 'late' : left >= 0.3 && !delayed ? 'perfect' : 'done'
}

/**
 * Points for a step. A squeezed step pays in proportion to the time it kept,
 * so time taken from the future (overtime or Delay) costs points later.
 */
export function pointsFor(r: Result, combo: number, keep: number): number {
  const base = r === 'perfect' ? 150 * combo : r === 'done' ? 100 * combo : 50
  return Math.round((base * Math.min(1, keep)) / 5) * 5
}

/** Stars from lateness. */
export function starsFor(arrival: number): number {
  const m = Math.max(0, Math.round(arrival))
  return m === 0 ? 3 : m <= 5 ? 2 : m <= LATE_ZONE ? 1 : 0
}
