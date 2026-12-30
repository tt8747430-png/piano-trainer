import { describe, expect, it } from 'vitest'
import type { PerformanceNote } from '@piano/music/arrangement'
import { tappedLine } from '@/shared/lib/exercise/testing'
import { rhythmMarks, rhythmOnsets, rhythmOver, rhythmSoFar, tapsCountFrom } from './rhythm-taps'

const SONG = tappedLine('C5@0 C3@0/lh D5@1 D3@2/lh')
const CUES = [
  { beatGroup: 0, at: 1 },
  { beatGroup: 1, at: 1.5 },
  { beatGroup: 2, at: 2 },
]
const right = (each: PerformanceNote) => each.hand === 'rh'

describe('rhythm taps: the onsets judged', () => {
  it('takes only the moments where the practised part strikes, on the transport’s clock', () => {
    expect(rhythmOnsets(SONG, right, CUES, 10)).toEqual([
      { beatGroup: 0, at: 11 },
      { beatGroup: 1, at: 11.5 },
    ])
    expect(rhythmOnsets(SONG, () => true, CUES, 10).map((each) => each.at)).toEqual([11, 11.5, 12])
  })

  it('leaves a note not yet passed unjudged, and names the last tap’s offset', () => {
    const onsets = rhythmOnsets(SONG, () => true, CUES, 0)
    const live = rhythmSoFar(onsets, [1.03], 1.6)
    expect(live.judgement.onsets.map((each) => each.verdict)).toEqual(['onTime'])
    expect(live.last?.offset).toBeCloseTo(0.03)
    expect(rhythmSoFar(onsets, [1.03], 1.8).judgement.onsets.map((each) => each.verdict)).toEqual([
      'onTime',
      'missed',
    ])
  })

  it('judges every onset once the music ends, and tints each struck head by its class', () => {
    const onsets = rhythmOnsets(SONG, right, CUES, 0)
    const over = rhythmOver(onsets, [0.85])
    expect(over.judgement.onsets.map((each) => each.verdict)).toEqual(['early', 'missed'])
    expect([...rhythmMarks(SONG, right, over)]).toEqual([
      ['0:72', 'early'],
      ['10080:74', 'missed'],
    ])
  })
})

describe('rhythm taps: the count-in', () => {
  it('leaves out taps along with the count-in, and keeps an early first note', () => {
    const from = tapsCountFrom(CUES, 10)
    const heard = [9, 9.5, 10, 10.5, 10.8].filter((tap) => tap >= from)
    expect(heard).toEqual([10.8])
  })
})

describe('rhythm taps: the needle', () => {
  it('keeps the last judged tap when a later tap is extra', () => {
    const onsets = rhythmOnsets(SONG, () => true, CUES, 0)
    expect(rhythmSoFar(onsets, [1.02, 1.05], 1.1).last?.offset).toBeCloseTo(0.02)
  })
})
