import { describe, expect, it } from 'vitest'
import { fingeringText, readFingerings } from '@piano/music'
import { readDraft, type PieceMusic } from '@/entities/piece'
import { delaySubstitutions, lookFingers } from './stems'
import { notesOf, setFingers } from './notes'

const SONG: PieceMusic = {
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C'],
  hands: { rh: 'C5^5/2[fto:4,ftoat:1,fring] D5/2', lh: 'C3/4' },
}

const first = (typed: string) => {
  const [note] = notesOf(setFingers(readDraft(SONG), 'rh', 0, readFingerings(typed, 1) ?? []), 'rh')
  return note
}

describe('fingering written over a finger that has its own look', () => {
  it('keeps the ring, and the late change while there still is one', () => {
    expect(first('5-3')?.marks).toEqual({ fingerTo: 3, fingerToAfter: 10080, fingerLook: 'ring' })
    expect(first('2(3)')?.marks).toEqual({ fingerOther: 3, fingerLook: 'ring' })
  })

  it('leaves nothing behind when the finger is deleted', () => {
    expect(first('')?.finger).toBeUndefined()
    expect(first('')?.marks).toBeUndefined()
  })
})

it('delays only a substitution, and only within the note; rings only a finger', () => {
  const draft = readDraft(SONG)
  expect(delaySubstitutions(draft, 'rh', 0, 2 * 10080)).toEqual(draft)
  const ringed = notesOf(lookFingers(draft, 'rh', { from: 0, to: 4 * 10080 }, 'underline'), 'rh')
  expect(ringed.map((n) => n.marks?.fingerLook)).toEqual(['underline', undefined])
  expect(fingeringText(5, ringed[0]?.marks)).toBe('5-4')
})
