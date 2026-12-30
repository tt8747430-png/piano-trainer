import { describe, expect, it } from 'vitest'
import { layoutOf, notationLayoutOf, readDraft, type PieceMusic } from '@/entities/piece'
import type { Meter } from '@piano/music'
import { notate, scoreToMei } from '@piano/music/notation'
import { draftMusic } from './draft-music'

const meiOf = (meter: Meter, rh: string) => {
  const music: PieceMusic = {
    key: 'C',
    meter,
    tempo: 80,
    pattern: 'r1',
    lines: ['{verse} _ _'],
    hands: { rh, lh: '- | -' },
  }
  return scoreToMei(notate(draftMusic(readDraft(music)), notationLayoutOf(layoutOf(music))))
}

const count = (mei: string, tag: string) => mei.split(`<${tag} `).length - 1

describe('a bar’s rest', () => {
  it.each(['4/4', '3/4', '6/8', '5/4'] as const)(
    'is one bar rest in an empty bar of %s',
    (meter) => {
      const mei = meiOf(meter, '- | -')
      expect(count(mei, 'mRest')).toBe(4)
      expect(count(mei, 'rest')).toBe(0)
    },
  )

  it('is written by value beside notes', () => {
    const mei = meiOf('4/4', 'C5/2 r/2 | -')
    expect(count(mei, 'rest')).toBe(1)
    expect(count(mei, 'mRest')).toBe(3)
  })

  it.each<[Meter, string]>([
    ['4/4', 'r/4[ferm] | -'],
    ['3/4', 'r/3[ferm] | -'],
    ['6/8', 'r/3[ferm] | -'],
  ])('stays one under a fermata in %s', (meter, rh) => {
    const mei = meiOf(meter, rh)
    expect(count(mei, 'fermata')).toBe(1)
    expect(count(mei, 'mRest')).toBe(4)
    expect(count(mei, 'rest')).toBe(0)
  })
})
