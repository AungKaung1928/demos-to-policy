import { describe, expect, it } from 'vitest'
import { mean, sd, seeds } from './seeds'

describe('chapter 4 data: training-seed spread', () => {
  it('reproduces the repo summary 0.38 ± 0.24', () => {
    expect(seeds).toHaveLength(6)
    expect(mean(seeds).toFixed(2)).toBe('0.38')
    expect(sd(seeds).toFixed(2)).toBe('0.24')
  })

  it('one-seed reports span 0.08 to 0.60 from the same recipe', () => {
    expect(Math.min(...seeds)).toBe(0.08)
    expect(Math.max(...seeds)).toBe(0.6)
  })
})
