import { expect, it } from 'vitest'
import type { Draft } from '@/entities/piece'
import { barTicks, C_MAJOR, midi } from '@piano/music'
import { scoreToMei } from '@piano/music/notation'
import { createSystemSheets } from './system-sheets'

const BAR = barTicks('4/4')
const bar = { ticks: BAR, chords: [] }
const sung = (from: number, bars: number) => ({
  midi: midi(72),
  spelled: { letter: 'C', accidental: 0 } as const,
  startTick: from * BAR,
  durationTicks: bars * BAR,
})

const draft: Draft = {
  notation: {},
  layouts: {},
  key: C_MAJOR,
  meter: '4/4',
  tempo: 90,
  pattern: 'r1',
  sections: [
    {
      mark: { kind: 'verse' },
      systems: [
        [bar, bar],
        [bar, bar],
      ],
    },
  ],
  staves: [
    { clef: 'treble', notes: [sung(1, 2), sung(3, 1)] },
    { clef: 'treble', notes: [sung(0, 1)] },
  ],
  leadSheet: true,
  lyricsOn: 'rh',
  hands: { rh: [], lh: [] },
  pedal: [],
  spans: [],
  rests: [],
}

it('carries a cue over the start of a line, its held note tied and its name not said again', () => {
  const cues = [{ staff: 'staff1', from: 'staff0', first: 1, last: 3, name: 'Soprano' }] as const
  const bars = createSystemSheets()(draft, undefined, undefined, true, false, cues).flatMap(
    ({ score }) => score.measures,
  )
  expect(bars.map(({ labels }) => labels?.map(({ text }) => text))).toEqual([
    undefined,
    ['Soprano'],
    undefined,
    undefined,
  ])
  expect(bars.map(({ staves }) => staves.staff1?.[0]?.events.map(({ kind }) => kind))).toEqual([
    ['notes'],
    ['notes'],
    ['notes'],
    ['notes'],
  ])
})

it('goes on with the line of a word held into the next line of music, until its last note', () => {
  const notes = [sung(0, 1), sung(1, 1), sung(2, 1), sung(3, 1)]
  const [first, ...others] = notes
  if (!first) throw new Error('no note')
  const held: Draft = {
    ...draft,
    staves: [
      {
        clef: 'treble',
        notes: [{ ...first, lyrics: [{ text: 'men', hyphen: false, held: 2 }] }, ...others],
      },
    ],
  }
  const lines = createSystemSheets()(held, undefined).map(({ score }) =>
    [...scoreToMei(score).matchAll(/<syl[^>]*con="u"[^>]*>|<syl\/>/g)].map(
      ([syllable]) => syllable,
    ),
  )
  expect(lines).toEqual([['<syl con="u">'], ['<syl con="u">', '<syl/>']])
})
