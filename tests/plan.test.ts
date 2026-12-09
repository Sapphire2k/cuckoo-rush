import { describe, expect, it } from 'vitest'
import { makeSteps, rebalance, finishKind, starsFor, START } from '../src/core/plan'

describe('the morning plan', () => {
  it('adds up to 65 minutes ending at the arrival', () => {
    const s = makeSteps()
    expect(rebalance(s, -1, START)).toBe(0)
  })

  it('squeezes later flexible steps in proportion when a step runs over', () => {
    const s = makeSteps()
    s[0].start = START
    // Wash runs 6 minutes over.
    const arrival = rebalance(s, 0, START + 5 + 6)
    expect(arrival).toBeCloseTo(0)
    expect(s[1].len).toBeCloseTo(8)
    expect(s[2].len).toBeCloseTo(8)
    expect(s[3].len).toBeCloseTo(8)
    expect(s[4].len).toBe(30)
  })

  it('stops at half the plan and then you are late', () => {
    const s = makeSteps()
    const arrival = rebalance(s, 0, START + 5 + 30)
    expect(s[1].len).toBeCloseTo(5)
    expect(arrival).toBeCloseTo(15)
  })

  it('gives the time back once you catch up', () => {
    const s = makeSteps()
    rebalance(s, 0, START + 15)
    rebalance(s, 0, START + 4)
    expect(s[1].len).toBe(10)
  })

  it('names the ending and counts stars', () => {
    expect(finishKind(0)).toBe('onTheDot')
    expect(finishKind(-2)).toBe('onTheDot')
    expect(finishKind(-3)).toBe('early')
    expect(finishKind(1)).toBe('late')
    expect(starsFor(-4, 0)).toBe(3)
    expect(starsFor(4, 0)).toBe(2)
    expect(starsFor(12, 0)).toBe(1)
    expect(starsFor(20, 0)).toBe(0)
    expect(starsFor(0, 2)).toBe(1)
  })
})
