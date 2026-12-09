// The ways to get there. A faster ride costs points but makes the commute shorter.

import type { RideKey } from '../games/types'

export interface Ride {
  key: RideKey
  minutes: number
  cost: number
}

export const RIDES: Ride[] = [
  { key: 'walk', minutes: 30, cost: 0 },
  { key: 'bike', minutes: 24, cost: 150 },
  { key: 'taxi', minutes: 17, cost: 400 },
  { key: 'rocket', minutes: 5, cost: 1200 },
]
