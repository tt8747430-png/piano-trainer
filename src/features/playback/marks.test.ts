import { describe, expect, it } from 'vitest'
import { tappedLine } from '@/shared/lib/exercise/testing'
import { midi, TICKS_PER_BEAT } from '@piano/music'
import type { Performance } from '@piano/music/arrangement'
import { audibleHands } from '@/shared/lib/schedule'
import { learnersMusic, practiceMarks } from './marks'

const LINE = tappedLine('C4@0 D4@1 E4@2')
const HELD_C: Performance = {
  ...LINE,
  notes: LINE.notes.map((n) =>
    n.midi === midi(60) ? { ...n, durationTicks: TICKS_PER_BEAT * 2 } : n,
  ),
}
const hands = audibleHands('both')
const marked = (beatGroup: number, held: boolean) =>
  [...practiceMarks(HELD_C, beatGroup, { hands, held }).keys()].sort((a, b) => a - b)

describe('the keys marked at a beat', () => {
  it('keep a held note while the song plays, until it ends', () => {
    expect([0, 1, 2].map((group) => marked(group, true))).toEqual([[60], [60, 62], [64]])
  })

  it('are only the notes to press when the player is waited for', () => {
    expect([0, 1, 2].map((group) => marked(group, false))).toEqual([[60], [62], [64]])
  })
})

describe('the keys of the part the learner took', () => {
  const [first, ...others] = LINE.notes
  const song: Performance = {
    ...LINE,
    staves: [{ clef: 'treble' }],
    notes: first ? [{ ...first, hand: 'staff', staff: 0 }, ...others] : [],
  }
  const keysAt = (beatGroup: number, mine: readonly ['staff0'] | null) => [
    ...practiceMarks(learnersMusic(song, mine), beatGroup, { hands, held: false }).values(),
  ]

  it('are the melody, under a hand, and never what the app plays beside it', () => {
    expect(keysAt(0, ['staff0']).map(({ tone }) => tone)).toEqual(['rh'])
    expect(keysAt(1, ['staff0'])).toEqual([])
  })

  it('are the whole piano’s when no part was taken', () => {
    expect(keysAt(1, null)).toHaveLength(1)
  })
})
