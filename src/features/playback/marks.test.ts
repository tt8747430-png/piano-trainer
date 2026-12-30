import { describe, expect, it } from 'vitest'
import { tappedLine } from '@/shared/lib/exercise/testing'
import { midi, TICKS_PER_BEAT } from '@piano/music'
import type { Performance } from '@piano/music/arrangement'
import { audibleHands } from '@/shared/lib/schedule'
import { practiceMarks } from './marks'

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
