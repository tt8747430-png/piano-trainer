import { describe, expect, it } from 'vitest'
import type { Answer } from './types'
import { weakestSkills } from './weakest'

const answered = (marks: string): Answer[] =>
  [...marks].map((mark, index) => ({
    correct: mark === '1',
    at: new Date(Date.UTC(2026, 11, 1 + index)).toISOString(),
  }))

const ranked = (answers: Parameters<typeof weakestSkills>[0]) =>
  weakestSkills(answers).map((weak) => weak.skill)

describe('weakestSkills', () => {
  it('ranks the skill with the more recent misses first', () => {
    expect(ranked({ 'chord:maj': answered('00111'), 'chord:min': answered('11100') })).toEqual([
      'chord:min',
      'chord:maj',
    ])
  })

  it('weighs each miss by its place, the newest counting most', () => {
    const [weak] = weakestSkills({ 'chord:d7': answered('11010') })
    expect(weak?.score).toBeCloseTo(8 / 15)
    expect(weak?.missed).toBe(2)
    expect(weak?.latest).toEqual([true, true, false, true, false])
  })

  it('reads only the latest five answers', () => {
    expect(ranked({ 'chord:maj': answered('0011111') })).toEqual([])
  })

  it('waits for three answers', () => {
    expect(ranked({ 'chord:maj': answered('00'), 'scale:dorian': answered('101') })).toEqual([
      'scale:dorian',
    ])
  })

  it('leaves out a skill with no miss', () => {
    expect(ranked({ 'scale:major': answered('11111') })).toEqual([])
  })

  it('puts more misses first when the weight is the same, then the skill', () => {
    expect(
      ranked({
        'scale:dorian': answered('101'),
        'scale:harmonic': answered('01101'),
        'chord:aug': answered('101'),
      }),
    ).toEqual(['scale:harmonic', 'chord:aug', 'scale:dorian'])
  })

  it('reads nothing from an empty store', () => {
    expect(ranked({})).toEqual([])
  })
})
