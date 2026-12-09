// What every step's mini-game looks like to the game loop.
// Coordinates are disc units: center (0, 0), radius 1, y pointing down.

import type { StepKey } from '../core/plan'

export type RideKey = 'walk' | 'bike' | 'taxi' | 'rocket'

export interface MiniOpts {
  /** 0 on Monday, 4 on Friday. */
  day: number
  /** How much of its plan the step kept (1 = all, 0.5 = squeezed hard). */
  ratio: number
  ride: RideKey
}

export interface Mini {
  goal: number
  got: number
  /** 0..1. When it reaches 1, the step is done. */
  progress(): number
  /** `dt` in real seconds, `dm` in game minutes. */
  update(dt: number, dm: number): void
  /** Called inside the disc transform; `px` is one screen pixel in disc units. */
  draw(g: CanvasRenderingContext2D, px: number, time: number): void
  down?(x: number, y: number): void
  move?(x: number, y: number): void
  up?(x: number, y: number): void
  key?(k: string, down: boolean): void
}

/** Squeezed steps ask for a bit less, but not as much less as the time they lost. */
export function goalFor(base: number, o: MiniOpts): number {
  return Math.max(1, Math.ceil(base * (1 + 0.12 * o.day) * (0.6 + 0.4 * o.ratio)))
}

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

export const rand = (a: number, b: number) => a + Math.random() * (b - a)
