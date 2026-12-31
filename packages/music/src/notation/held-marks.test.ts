import { expect, it } from 'vitest'
import { C_MAJOR, midi, TICKS_PER_BEAT, type NoteMarks } from '@piano/music'
import { scoreToMei } from './mei'
import { notate } from './notate'

const BAR = 4 * TICKS_PER_BEAT

const dynamicsOf = (from: number, beats: number, at: number, marks: NoteMarks) => {
  const mei = scoreToMei(
    notate({
      key: C_MAJOR,
      meter: '4/4',
      bars: [0, 1].map((bar) => ({ startTick: bar * BAR, beats: 4 })),
      notes: [
        {
          midi: midi(74),
          spelled: { letter: 'D', accidental: 0 },
          startTick: from * TICKS_PER_BEAT,
          durationTicks: beats * TICKS_PER_BEAT,
          hand: 'rh',
        },
      ],
      rests: [{ hand: 'rh', startTick: at * TICKS_PER_BEAT, durationTicks: TICKS_PER_BEAT, marks }],
      chords: [],
    }),
  )
  return mei
    .split('</measure>')
    .map((bar) =>
      [
        ...bar.matchAll(
          /<(dynam|fermata) xml:id="[^"]*-(\d+)-1-\w+"[^>]* (tstamp|startid)="([^"]+)"/g,
        ),
      ].map(
        ([, element, tick, by, place]) =>
          `${element} ${Number(tick) / TICKS_PER_BEAT} ${by} ${place}`,
      ),
    )
    .slice(0, 2)
}

it('draws a dynamic at its beat inside a held note', () => {
  expect(dynamicsOf(0, 4, 2, { dynamic: 'p' })).toEqual([['dynam 2 tstamp 3'], []])
})

it('draws it in the next bar where the note is tied over', () => {
  expect(dynamicsOf(2, 6, 5, { dynamic: 'p' })).toEqual([[], ['dynam 5 tstamp 2']])
  expect(dynamicsOf(2, 6, 4, { dynamic: 'p' })).toEqual([[], ['dynam 4 tstamp 1']])
})

it('draws no fermata there, which a note or a rest carries', () => {
  expect(dynamicsOf(0, 4, 2, { articulations: ['fermata'], dynamic: 'p' })).toEqual([
    ['dynam 2 tstamp 3'],
    [],
  ])
})
