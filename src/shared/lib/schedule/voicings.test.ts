import { describe, expect, it } from 'vitest'
import { notate } from '@piano/music/notation'
import { voicingsMusic } from './voicings'

describe('voicings written on the staff', () => {
  it('gives the hand that waits a bar rest', () => {
    const { measures } = notate(
      voicingsMusic([
        { symbol: 'C', hands: 'C3 |' },
        { symbol: 'C', hands: '| E4 G4 C5' },
      ]),
    )
    const waiting = [measures[0]?.staves.treble[0], measures[1]?.staves.bass[0]]
    expect(waiting.map((voice) => voice?.events)).toEqual([
      [expect.objectContaining({ kind: 'rest', hidden: false })],
      [expect.objectContaining({ kind: 'rest', hidden: false })],
    ])
  })
})
