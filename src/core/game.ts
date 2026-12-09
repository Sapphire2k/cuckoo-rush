// One morning, played. The clock never stops while you play a step.
// Overtime squeezes the steps after it; the commute only gets shorter with a faster ride.

import { makeSteps, rebalance, ratio, finishKind, resultOf, pointsFor, starsFor, DELAY, START, type Finish, type Step } from './plan'
import { RIDES, type Ride } from './rides'
import { makeMini } from '../games'
import type { Mini } from '../games/types'
import { sfx, buzz } from '../audio/synth'
import { rollEvent, rollSpice, type DayEvent } from './events'
import { streak } from './streak'
import { surprise } from '../games/surprise'

export type Phase = 'title' | 'intro' | 'play' | 'ride' | 'end'

export type Ending = { arrival: number; kind: Finish; stars: number; bonus: number }

export interface Hooks {
  phase(p: Phase): void
  stepDone(step: Step, points: number, index: number): void
  overtime(): void
  toast(key: 'delayed' | 'delayedFree' | 'noRoom' | 'walking' | 'onRoll'): void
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
  event: DayEvent = rollEvent(0)
  /** This step's difficulty roll. */
  spice = 1
  /** How much of its plan this step kept when it started (1 = not squeezed). Scales its points. */
  keep = 1
  /** Kept per step for the end screen. */
  keeps: number[] = []
  private delayed = false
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
    Object.assign(this, { ride: RIDES[0], points: [], keeps: [], mini: null, ending: null, event: rollEvent(day) })
    this.now += this.event.lateStart
    streak.reset()
    this.intro = 2.6
    this.setPhase('intro')
    sfx.cuckoo()
  }

  private setPhase(p: Phase) {
    this.hooks.phase((this.phase = p))
  }

  update(dt: number) {
    if (this.phase === 'intro') {
      this.intro -= dt
      if (this.intro <= 0) {
        if (this.event.flow) streak.give(this.event.flow)
        this.startStep(0)
      }
      return
    }
    if (this.phase !== 'play' || !this.mini) return
    streak.update(dt)
    surprise.update(dt)
    const dm = (dt / this.spm) * streak.rate
    const before = this.now
    this.now += dm
    if (Math.floor(this.now) !== Math.floor(before)) sfx.tick()
    this.mini.update(dt, dm)
    this.score += streak.drain()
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
    this.warned = this.delayed = false
    this.keep = s.key === 'commute' ? 1 : Math.min(1, ratio(s))
    this.spice = rollSpice(this.day)
    this.mini = makeMini(s.key, { day: this.day, ratio: ratio(s), ride: this.ride.key, spice: this.spice, event: this.event.key }, s.len)
    surprise.arm(0.5)
    if (this.combo >= 2 && i > 0) {
      // Two clean steps in a row: the next one starts in Flow.
      streak.give(2 + this.combo)
      this.hooks.toast('onRoll')
    }
    this.setPhase('play')
  }

  /** What a ride costs today. */
  cost = (r: Ride) => Math.round(r.cost * this.event.rideCost)

  /** The player picked how to get there. Paid from the score. */
  chooseRide(r: Ride) {
    if (this.phase !== 'ride' || this.cost(r) > this.score) return
    this.ride = r
    this.score -= this.cost(r)
    this.cur.plan = this.cur.len = r.minutes
    this.startStep(this.idx)
  }

  /** +5 minutes for this step, taken from the steps after it. */
  delay() {
    const s = this.cur
    if (this.phase !== 'play' || this.delays <= 0 || s.key === 'commute') return
    this.delays--
    this.delayed = true
    s.len += DELAY
    this.warned = this.now > (s.start ?? 0) + s.len
    const before = this.arrival
    this.arrival = rebalance(this.steps, this.idx, this.curEnd())
    const squeezed = this.steps.slice(this.idx + 1).some((f) => f.len < f.plan - 0.01)
    this.hooks.toast(this.arrival > 0 && this.arrival >= before - 0.01 ? 'noRoom' : squeezed ? 'delayed' : 'delayedFree')
    sfx.chime(988, 0, 0.08)
  }

  /** A step ends only when it's done: there is no skipping. Overtime is the price. */
  private finish() {
    const s = this.cur
    s.end = this.now
    // Done early: the unused minutes (a Delay included) go back to the steps after it.
    this.arrival = rebalance(this.steps, this.idx, this.now)
    const r = resultOf(s, this.now, this.delayed)
    this.combo = r === 'late' ? 0 : this.combo + 1
    this.bestCombo = Math.max(this.bestCombo, this.combo)
    const pts = pointsFor(r, Math.min(3, this.combo), this.keep)
    s.result = r
    this.points[this.idx] = pts
    this.keeps[this.idx] = this.keep
    this.score += pts
    void (r === 'perfect' || r === 'done' ? sfx.done(r === 'perfect') : sfx.thud(0.15))
    this.hooks.stepDone(s, pts, this.idx)
    if (this.idx < this.steps.length - 1) this.startStep(this.idx + 1)
    else this.end()
  }

  private end() {
    const arrival = this.now
    const kind = finishKind(arrival)
    const bonus = kind === 'onTheDot' ? 300 : kind === 'early' ? 100 : -20 * Math.round(arrival)
    this.score = Math.max(0, this.score + bonus)
    this.arrival = arrival
    this.ending = { arrival, kind, stars: starsFor(arrival), bonus }
    sfx.arrive(kind)
    this.setPhase('end')
  }
}
