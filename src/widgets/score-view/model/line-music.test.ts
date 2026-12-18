import { describe, expect, it } from 'vitest'
import type { Draft } from '@/entities/piece'
import { barTicks, C_MAJOR, type Meter } from '@/shared/lib/music'
import { oneLine } from './line-music'

const bar = (meter: Meter) => ({ ticks: barTicks(meter), chords: [] })

const draftOf = (sections: Draft['sections']): Draft => ({
  notation: {},
  layouts: {},
  key: C_MAJOR,
  meter: '3/4',
  tempo: 90,
  pattern: 'r1',
  sections,
  staves: [],
  leadSheet: false,
  lyricsOn: 'rh',
  hands: { rh: [], lh: [] },
  pedal: [],
})

const headed = (draft: Draft) =>
  oneLine(draft).flatMap((line) => line.labels.map((label) => label.section))

describe('section headings on the score', () => {
  it('names a section that only changes the meter under the heading before it', () => {
    const draft = draftOf([
      { mark: { kind: 'verse' }, lines: [[bar('3/4'), bar('3/4')]] },
      { mark: { kind: 'verse' }, lines: [[{ ...bar('6/8'), meterChange: { meter: '6/8' } }]] },
      { mark: { kind: 'chorus' }, lines: [[bar('6/8')]] },
    ])

    expect(headed(draft)).toEqual([0, undefined, undefined, 2])
  })
})
