import { describe, expect, it } from 'vitest'
import { readDraft, type Draft } from '@/entities/piece'
import { barTicks, C_MAJOR, midi, timeSignature, type Meter } from '@piano/music'
import { notate, scoreToMei } from '@piano/music/notation'
import { systemMusic, systemsOf, oneSystem, timeBeforeSystem } from './system-music'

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
  oneSystem(draft, undefined).flatMap((system) => system.labels.map((label) => label.section))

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

describe('a bar split at a repeat between two lines', () => {
  const half = { ticks: barTicks('3/4') / 2, chords: [] }
  const draft = draftOf([
    {
      mark: { kind: 'verse' },
      systems: [[bar('3/4'), half], [{ ...half, repeatStart: true }, bar('3/4')], [bar('3/4')]],
    },
  ])

  it('prints no time signature of its own on either line', () => {
    const systems = systemsOf(draft, undefined)
    const times = systems.flatMap((system) =>
      notate({
        ...systemMusic(draft, undefined, system),
        continued: system.start > 0,
      }).measures.map(({ time }) => `${time.count}/${time.unit}`),
    )
    expect(times).toEqual(['3/4', '3/4', '3/4', '3/4', '3/4'])
    expect(systems.map((system) => timeBeforeSystem(draft, system))).toEqual([
      undefined,
      timeSignature(3, '3/4'),
      timeSignature(3, '3/4'),
    ])
  })
})

describe('the tempo on the score', () => {
  it('keeps its word beside the number', () => {
    const draft = {
      ...draftOf([{ mark: { kind: 'verse' }, systems: [[bar('3/4')]] }]),
      tempoText: 'Allegro scherzando',
    }
    expect(
      oneSystem(draft, undefined).map((system) => systemMusic(draft, undefined, system).tempoText),
    ).toEqual(['Allegro scherzando'])
  })
})

it('goes on with the rehearsal marks of the lines before', () => {
  const lettered = { ...bar('3/4'), rehearsalMark: { count: 'letters' } } as const
  const numbered = { ...bar('3/4'), rehearsalMark: { count: 'bars' } } as const
  const draft = draftOf([
    {
      mark: { kind: 'verse' },
      systems: [
        [lettered, lettered],
        [bar('3/4'), lettered, numbered],
      ],
    },
  ])
  const texts = systemsOf(draft, undefined).map((system) =>
    notate(systemMusic(draft, undefined, system)).measures.map(({ rehearsal }) => rehearsal),
  )
  expect(texts).toEqual([
    ['A', 'B'],
    [undefined, 'C', '5'],
  ])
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
    const later = systemsOf(draft, undefined)[1]
    expect(later && systemMusic(draft, undefined, later).timeSymbol).toBe(true)
  })

  it('shows the figures when the change in force wrote them, whatever the song opens with', () => {
    const draft = { ...lines(), timeSymbol: true as const }
    const later = systemsOf(draft, undefined)[1]
    expect(later && systemMusic(draft, undefined, later).timeSymbol).toBeUndefined()
  })
})

describe('the rest of an empty bar', () => {
  const meiOf = (draft: Draft) =>
    oneSystem(draft, undefined).map((system) =>
      scoreToMei(notate(systemMusic(draft, undefined, system))),
    )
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

describe('slurs, hairpins and note lines over a system break', () => {
  const beat = barTicks('3/4') / 3
  const note = (startTick: number) => ({
    midi: midi(60),
    spelled: { letter: 'C', accidental: 0 } as const,
    startTick,
    durationTicks: beat,
  })
  const crossing = { layer: 'rh', from: 2 * beat, to: 4 * beat } as const
  const draft: Draft = {
    ...draftOf([{ mark: { kind: 'verse' }, systems: [[bar('3/4')], [bar('3/4')]] }]),
    hands: { rh: [0, 1, 2, 3, 4, 5].map((at) => note(at * beat)), lh: [] },
    spans: [
      { kind: 'slur', ...crossing },
      { kind: 'hairpin', form: 'cresc', ...crossing },
      { kind: 'noteLine', look: 'solid', ...crossing },
    ],
  }

  it.each(['<slur', '<hairpin', '<gliss'])('are drawn on both systems: %s', (sign) => {
    const drawn = systemsOf(draft, undefined).map((system) =>
      scoreToMei(notate(systemMusic(draft, undefined, system))),
    )
    expect(drawn.map((mei) => mei.split(sign).length - 1)).toEqual([1, 1])
  })
})

describe('a suspension that resolves on the next line', () => {
  const draft = readDraft({
    key: 'C',
    meter: '4/4',
    tempo: 80,
    pattern: 'r1',
    lines: ['{verse} C', '{verse} C'],
    staves: [{ notes: 'C3/4[fb:4-3%20r%3D6] | D3/2 D3/2' }],
    leadSheet: true,
  })

  it('leaves its figure on the first line and its resolution at its beat on the second', () => {
    const figures = systemsOf(draft, undefined).map((system) =>
      [
        ...scoreToMei(notate(systemMusic(draft, undefined, system))).matchAll(
          /<harm xml:id="([^"]+)"[^>]*(?:startid|tstamp)="([^"]+)"[^>]*><fb><f[^>]*>(.)/g,
        ),
      ].map(([, id, at, figure]) => ({ id, at, figure })),
    )
    expect(figures).toEqual([
      [{ id: 'k-staff0-0-1-figures', at: '#n-staff0-0-1-0', figure: '4' }],
      [{ id: 'k-staff0--40320-1-figures', at: '3', figure: '3' }],
    ])
  })
})
