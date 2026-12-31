import { describe, expect, it } from 'vitest'
import { chapterAt, pageKey } from './pageKeys'

describe('page keys', () => {
  it('finds the open chapter from the section positions', () => {
    expect(chapterAt([200, 1300, 2600], false)).toBeNull()
    expect(chapterAt([-1100, 0, 1300], false)).toBe(1)
    expect(chapterAt([-3000, -1900, 300], true)).toBe(2)
  })

  it('arrows change the chapter, past either end is the top', () => {
    expect(pageKey('ArrowRight', null, 5)).toBe(0)
    expect(pageKey('ArrowRight', 0, 5)).toBe(1)
    expect(pageKey('ArrowRight', 4, 5)).toBe('top')
    expect(pageKey('ArrowLeft', 3, 5)).toBe(2)
    expect(pageKey('ArrowLeft', 0, 5)).toBe('top')
    expect(pageKey('ArrowLeft', null, 5)).toBeNull()
  })

  it('H, L and other keys', () => {
    expect(pageKey('H', 2, 5)).toBe('top')
    expect(pageKey('l', null, 5)).toBe('lang')
    expect(pageKey('a', 2, 5)).toBeNull()
  })
})
