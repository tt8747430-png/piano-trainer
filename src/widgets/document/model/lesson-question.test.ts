import { describe, expect, it } from 'vitest'
import type { Midi } from '@/shared/lib/music'
import { midi } from '@/shared/lib/music'
import {
  FRESH_QUESTION,
  questionAnswer,
  questionReducer,
  type QuestionState,
} from './lesson-question'

const E4 = midi(64)
const G4 = midi(67)
const G_SHARP_4 = midi(68)
const B4 = midi(71)
const E3 = midi(52)
const C4 = midi(60)

const tap = (chord: string, keys: readonly Midi[]): QuestionState => {
  const answer = questionAnswer({ chord })
  return keys.reduce<QuestionState>(
    (state, key) => questionReducer(state, { type: 'toggle', key, answer }),
    FRESH_QUESTION,
  )
}

describe('correcting a wrong answer', () => {
  it('lets the next key take the place of the wrong one', () => {
    expect(tap('E', [E4, G4, B4]).stage).toBe('wrong')
    expect(tap('E', [E4, G4, B4, G_SHARP_4])).toEqual({
      stage: 'right',
      chosen: [E4, B4, G_SHARP_4],
    })
  })

  it('keeps a right key that is played again', () => {
    expect(tap('E', [E4, G4, B4, E4, G_SHARP_4, B4]).stage).toBe('right')
  })

  it('adds the bass below a chord that only lacked it', () => {
    expect(tap('C/E', [C4, E4, G4]).stage).toBe('wrong')
    expect(tap('C/E', [C4, E4, G4, E3]).stage).toBe('right')
  })
})
