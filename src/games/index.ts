import type { StepKey } from '../core/plan'
import { wash } from './wash'
import { breakfast } from './breakfast'
import { toilet } from './toilet'
import { dress } from './dress'
import { commute } from './commute'
import type { Mini, MiniOpts } from './types'

/** Makes the mini-game for a step. `minutes` is the step's length (used by the commute). */
export function makeMini(key: StepKey, o: MiniOpts, minutes: number): Mini {
  switch (key) {
    case 'wash':
      return wash(o)
    case 'breakfast':
      return breakfast(o)
    case 'toilet':
      return toilet(o)
    case 'dress':
      return dress(o)
    case 'commute':
      return commute(o, minutes)
  }
}
