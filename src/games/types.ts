// What every step's mini-game looks like to the game loop.
// Scene units: x runs -1..1 across the stage, y points down from the middle and runs -view.hh..view.hh.

import type { StepKey } from '../core/plan'
import type { EventKey } from '../core/events'

export type RideKey = 'walk' | 'bike' | 'taxi' | 'rocket'

export interface MiniOpts {
  /** 0 on Monday, 4 on Friday. */
  day: number
  /** How much of its plan the step kept (1 = all, 0.5 = squeezed hard). */
  ratio: number
  ride: RideKey
  /** This step's luck of the draw: 0.85 easy, 1 normal, 1.2 tricky. */
  spice: number
  /** Today's event. */
  event: EventKey
}

export interface Mini {
  goal: number
  got: number
  /** 0..1. When it reaches 1, the step is done. */
  progress(): number
  /** `dt` in real seconds, `dm` in game minutes. */
  update(dt: number, dm: number): void
  /** Called inside the scene transform; `px` is one screen pixel in scene units. */
  draw(g: CanvasRenderingContext2D, px: number, time: number): void
  down?(x: number, y: number): void
  move?(x: number, y: number): void
  up?(x: number, y: number): void
  key?(k: string, down: boolean): void
}

/** The scene's size, kept up to date by the stage. `top` is just under the wall clock. */
export const view = { hh: 1.4, top: -0.6 }

/** Squeezed steps ask for a bit less, but not as much less as the time they lost. */
export function goalFor(base: number, o: MiniOpts): number {
  return Math.max(1, Math.ceil(base * (1 + 0.12 * o.day) * (0.6 + 0.4 * o.ratio)))
}

/** How often a gold (counts double) item shows up. */
export const goldChance = (o: MiniOpts) => (o.event === 'lucky' ? 0.2 : 0.07)

export const COLORS: Record<StepKey, string> = {
  wash: '#6fe3d4',
  breakfast: '#ffc46b',
  toilet: '#b9a3ff',
  dress: '#ff94b8',
  commute: '#ff9a3c',
}

export const CREAM = '#fff3d6'
export const LATE = '#ff6f8e'
export const GOOD = '#7ee0a1'
export const GOLD = '#ffd75e'
export const FLOW = '#8fe9ff'

export const rand = (a: number, b: number) => a + Math.random() * (b - a)
export const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))
