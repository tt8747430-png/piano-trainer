import { describe, expect, it } from 'vitest'
import type { Draft } from '@/entities/piece'
import { barTicks, C_MAJOR, type Meter } from '@/shared/lib/music'
import { notate, scoreToMei } from '@/shared/lib/notation'
import { systemMusic, systemsOf, oneSystem } from './system-music'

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
  spans: [],
  rests: [],
})

const headed = (draft: Draft) =>
  oneSystem(draft).flatMap((system) => system.labels.map((label) => label.section))

describe('section headings on the score', () => {
  it('names a section that only changes the meter under the heading before it', () => {
    const draft = draftOf([
      { mark: { kind: 'verse' }, systems: [[bar('3/4'), bar('3/4')]] },
      { mark: { kind: 'verse' }, systems: [[{ ...bar('6/8'), meterChange: { meter: '6/8' } }]] },
      { mark: { kind: 'chorus' }, systems: [[bar('6/8')]] },
    ])

    expect(headed(draft)).toEqual([0, undefined, undefined, 2])
  })
})

describe('the time signature opening a later line', () => {
  const lines = (symbol?: 'cut') =>
    draftOf([
      {
        mark: { kind: 'verse' },
        systems: [
          [
            bar('3/4'),
            { ...bar('2/2'), meterChange: { meter: '2/2', ...(symbol ? { symbol } : {}) } },
          ],
          [bar('2/2')],
        ],
      },
    ])

  it('shows cut time when the change in force wrote it', () => {
    const draft = lines('cut')
    const later = systemsOf(draft)[1]
    expect(later && systemMusic(draft, later).timeSymbol).toBe(true)
  })

  it('shows the figures when the change in force wrote them, whatever the song opens with', () => {
    const draft = { ...lines(), timeSymbol: true as const }
    const later = systemsOf(draft)[1]
    expect(later && systemMusic(draft, later).timeSymbol).toBeUndefined()
  })
})

describe('the rest of an empty bar', () => {
  const meiOf = (draft: Draft) =>
    oneSystem(draft).map((system) => scoreToMei(notate(systemMusic(draft, system))))
  const empty = draftOf([{ mark: { kind: 'verse' }, systems: [[bar('4/4'), bar('4/4')]] }])

  it('shows on screen as it does on paper', () => {
    const [mei = ''] = meiOf({ ...empty, meter: '4/4' })
    expect(mei.split('<mRest ').length - 1).toBe(4)
    expect(mei).not.toContain('"h-')
  })

  it('keeps the fermata put on it', () => {
    const [mei = ''] = meiOf({
      ...empty,
      meter: '4/4',
      rests: [
        {
          layer: 'rh',
          startTick: 0,
          durationTicks: barTicks('4/4'),
          marks: { articulations: ['fermata'] },
        },
      ],
    })
    expect(mei).toContain('<fermata')
  })
})
