// One morning, played. The clock never stops while you play a step.
// Overtime squeezes the steps after it; the commute only gets shorter with a faster ride.

import { makeSteps, rebalance, ratio, finishKind, starsFor, DELAY, START, type Finish, type Result, type Step } from './plan'
import { RIDES, type Ride } from './rides'
import { makeMini } from '../games'
import type { Mini } from '../games/types'
import { sfx, buzz } from '../audio/synth'

export type Phase = 'title' | 'intro' | 'play' | 'ride' | 'end'

export interface Ending {
  arrival: number
  kind: Finish
  stars: number
  skipped: number
  bonus: number
}

export interface Hooks {
  phase(p: Phase): void
  stepDone(step: Step, points: number, index: number): void
  overtime(): void
  toast(key: 'delayed' | 'noRoom' | 'walking'): void
}

export class Game {
  phase: Phase = 'title'
  day = 0
  steps: Step[] = makeSteps()
  idx = 0
  now = START
  score = 0
  combo = 0
  bestCombo = 0
  delays = 2
  arrival = 0
  ride: Ride = RIDES[0]
  points: number[] = []
  mini: Mini | null = null
  ending: Ending | null = null
  private intro = 0
  private warned = false

  constructor(private hooks: Hooks) {}

  /** Real seconds per game minute. Later days run a little faster. */
  get spm() {
    return 1.2 - 0.05 * this.day
  }
  get cur(): Step {
    return this.steps[this.idx]
  }
  get overtime() {
    const s = this.cur
    return this.phase === 'play' && s.key !== 'commute' && s.start !== null && this.now > s.start + s.len
  }

  begin(day: number) {
    Object.assign(this, { day, steps: makeSteps(), idx: 0, now: START, score: 0, combo: 0, bestCombo: 0, delays: 2, arrival: 0 })
    Object.assign(this, { ride: RIDES[0], points: [], mini: null, ending: null })
    this.intro = 1.8
    this.setPhase('intro')
    sfx.cuckoo()
  }

  private setPhase(p: Phase) {
    this.phase = p
    this.hooks.phase(p)
  }

  update(dt: number) {
    if (this.phase === 'intro') {
      this.intro -= dt
      if (this.intro <= 0) this.startStep(0)
      return
    }
    if (this.phase !== 'play' || !this.mini) return
    const dm = dt / this.spm
    const before = this.now
    this.now += dm
    if (Math.floor(this.now) !== Math.floor(before)) sfx.tick()
    this.mini.update(dt, dm)
    this.arrival = rebalance(this.steps, this.idx, this.curEnd())
    if (this.overtime && !this.warned) {
      this.warned = true
      sfx.overtime()
      buzz(30)
      this.hooks.overtime()
    }
    if (this.mini.progress() >= 1) this.finish()
  }

  /** When the current step will end, as far as we can tell now. */
  curEnd(): number {
    const s = this.cur
    if (s.start === null) return this.now + s.len
    if (s.key === 'commute') return this.now + (1 - (this.mini?.progress() ?? 0)) * s.len
    return Math.max(this.now, s.start + s.len)
  }

  private startStep(i: number) {
    this.idx = i
    const s = this.cur
    if (s.key === 'commute' && this.phase !== 'ride') {
      this.arrival = rebalance(this.steps, i - 1, this.now)
      if (Math.round(this.now + RIDES[0].minutes) < 1) {
        this.hooks.toast('walking')
        this.phase = 'ride'
        this.chooseRide(RIDES[0])
        return
      }
      this.setPhase('ride')
      return
    }
    s.start = this.now
    this.warned = false
    this.mini = makeMini(s.key, { day: this.day, ratio: ratio(s), ride: this.ride.key }, s.len)
    this.setPhase('play')
  }

  /** The player picked how to get there. Paid from the score. */
  chooseRide(r: Ride) {
    if (this.phase !== 'ride' || r.cost > this.score) return
    this.ride = r
    this.score -= r.cost
    const c = this.cur
    c.plan = c.len = r.minutes
    this.startStep(this.idx)
  }

  /** +5 minutes for this step, taken from the steps after it. */
  delay() {
    const s = this.cur
    if (this.phase !== 'play' || this.delays <= 0 || s.key === 'commute') return
    this.delays--
    s.len += DELAY
    this.warned = this.now > (s.start ?? 0) + s.len
    const before = this.arrival
    this.arrival = rebalance(this.steps, this.idx, this.curEnd())
    this.hooks.toast(this.arrival > 0 && this.arrival >= before - 0.01 ? 'noRoom' : 'delayed')
    sfx.chime(988, 0, 0.08)
  }

  /** Next: end this step now, done or not. The commute can't be skipped. */
  next() {
    if (this.phase === 'play' && this.cur.key !== 'commute') this.finish()
  }

  private finish() {
    const s = this.cur
    const p = this.mini!.progress()
    s.end = this.now
    let r: Result
    let pts = 0
    if (s.key === 'commute') r = 'done'
    else if (p >= 1) {
      const left = (s.start! + s.len - this.now) / s.len
      if (left < 0) r = 'late'
      else r = left >= 0.3 ? 'perfect' : 'done'
    } else r = p >= 0.5 ? 'rushed' : 'skipped'
    if (r === 'perfect' || r === 'done') {
      this.combo++
      pts = (r === 'perfect' ? 150 : 100) * Math.min(3, this.combo)
    } else {
      if (s.key !== 'commute') this.combo = 0
      pts = r === 'late' ? 50 : r === 'rushed' ? 30 : 0
    }
    this.bestCombo = Math.max(this.bestCombo, this.combo)
    s.result = r
    this.points[this.idx] = pts
    this.score += pts
    if (r === 'perfect' || r === 'done') sfx.done(r === 'perfect')
    else sfx.thud(0.15)
    this.hooks.stepDone(s, pts, this.idx)
    if (this.idx < this.steps.length - 1) this.startStep(this.idx + 1)
    else this.end()
  }

  private end() {
    const arrival = this.now
    const kind = finishKind(arrival)
    const skipped = this.steps.filter((s) => s.result === 'skipped').length
    const late = Math.max(0, Math.round(arrival))
    const bonus = kind === 'onTheDot' ? 300 : kind === 'early' ? 100 : -20 * late
    this.score = Math.max(0, this.score + bonus)
    this.arrival = arrival
    this.ending = { arrival, kind, stars: starsFor(arrival, skipped), skipped, bonus }
    sfx.arrive(kind)
    this.setPhase('end')
  }
}
