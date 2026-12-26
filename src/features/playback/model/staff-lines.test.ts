import { describe, expect, it } from 'vitest'
import { voicingsMusic } from '@/shared/lib/schedule'
import { staffLines } from './staff-lines'

const stavesOf = (...hands: string[]) =>
  staffLines(
    hands.map((each) => ({ symbol: 'C', hands: each })),
    (shown) => voicingsMusic(shown),
  ).map(({ staff }) => staff)

describe('the staves of an example', () => {
  it('is one staff when one hand plays throughout', () => {
    expect(stavesOf('| C4 E4 G4', '| E4 G4 C5')).toEqual(['treble'])
    expect(stavesOf('C3 G3 |')).toEqual(['bass'])
  })

  it('is a grand staff on every line once both hands play', () => {
    const right = '| C4 E4 G4'
    expect(stavesOf(right, right, right, right, 'C3 | E4 G4')).toEqual([undefined, undefined])
  })
})
