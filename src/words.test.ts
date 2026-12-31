import { describe, expect, it } from 'vitest'
import { WORDS, WORDS_OF } from './words'

describe('word lists', () => {
  it('no repeats in a chapter, and every word is shown somewhere', () => {
    for (const ids of Object.values(WORDS_OF)) expect(new Set(ids).size).toBe(ids.length)
    expect(new Set(Object.values(WORDS_OF).flat())).toEqual(new Set(Object.keys(WORDS)))
  })
})
