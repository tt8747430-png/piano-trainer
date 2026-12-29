import { describe, expect, it } from 'vitest'
import { judgeTaps, type RhythmOnset } from '@/features/playback'
import { tappedLine } from '@/shared/lib/exercise/testing'
import { rhythmResult } from './rhythm-result'

const SONG = tappedLine('C4@0 D4@2 E4@4 F4@8')

const ONSETS: RhythmOnset[] = [
  { beatGroup: 0, at: 1 },
  { beatGroup: 1, at: 1.5 },
  { beatGroup: 2, at: 2 },
  { beatGroup: 3, at: 3 },
]

describe('rhythmResult', () => {
  it('marks each bar with a mistimed or missed note, and keeps the run’s timing', () => {
    const taps = [1.05, 1.56, 2.2, 2.5]
    const result = rhythmResult(
      SONG,
      {
        onsets: ONSETS,
        judgement: judgeTaps(
          ONSETS.map((each) => each.at),
          taps,
        ),
        last: null,
      },
      'both',
    )
    expect(result.steps).toEqual(['clean', 'slip', 'slip'])
    expect(result.accuracy).toBe(40)
    expect(result.rhythm).toEqual({ notes: 4, hit: 2, missed: 1, extra: 1, offsetMs: 103 })
  })
})

it('says which bars had nothing to tap, so a loop’s result leaves out the rest of the song', () => {
  const onsets = ONSETS.slice(2, 3)
  const result = rhythmResult(SONG, { onsets, judgement: judgeTaps([2], [2]), last: null }, 'both')
  expect(result.unplayed).toEqual([0, 2])
})
