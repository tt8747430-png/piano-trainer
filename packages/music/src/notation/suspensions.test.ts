import { expect, it } from 'vitest'
import { C_MAJOR, midi, TICKS_PER_BEAT, type NoteMarks } from '@piano/music'
import { scoreToMei } from './mei'
import { notate } from './notate'

interface Bass {
  readonly from: number
  readonly beats: number
  readonly marks?: NoteMarks
}

const figuresIn = (bass: readonly Bass[]) =>
  scoreToMei(
    notate({
      key: C_MAJOR,
      meter: '4/4',
      bars: [0, 1].map((bar) => ({ startTick: bar * 4 * TICKS_PER_BEAT, beats: 4 })),
      notes: bass.map(({ from, beats, marks }) => ({
        midi: midi(48),
        spelled: { letter: 'C', accidental: 0 },
        startTick: from * TICKS_PER_BEAT,
        durationTicks: beats * TICKS_PER_BEAT,
        hand: 'lh',
        ...(marks ? { marks } : {}),
      })),
      chords: [],
    }),
  )
    .split('</measure>')
    .slice(0, 2)
    .map((bar) =>
      [...bar.matchAll(/<harm ([^>]*)><fb>(.*?)<\/fb>/g)].map(
        ([, attributes = '', rows = '']) =>
          `${/ (?:tstamp|startid)="([^"]+)"/.exec(attributes)?.[1]}: ${[...rows.matchAll(/<f>([^<]*)<\/f>/g)].map(([, figure], row) => `${figure}${attributes.includes(`suspended-${row}`) ? '—' : ''}`).join(' ')}`,
      ),
    )

it('puts a resolution halfway through its bass note, on the row of the figure it resolves', () => {
  expect(figuresIn([{ from: 0, beats: 4, marks: { figures: '6 #4-3' } }])).toEqual([
    ['#n-bass-0-1-0: 6 ♯4—', '3:  3'],
    [],
  ])
})

it('counts the whole length of a note tied over the barline', () => {
  expect(figuresIn([{ from: 2, beats: 4, marks: { figures: '4-3' } }])).toEqual([
    [`#n-bass-${2 * TICKS_PER_BEAT}-1-0: 4—`],
    ['1: 3'],
  ])
})

it('resolves under a later bass note', () => {
  expect(
    figuresIn([
      { from: 3, beats: 1, marks: { figures: '9-8 r=2' } },
      { from: 4, beats: 1 },
      { from: 5, beats: 1 },
    ]),
  ).toEqual([[`#n-bass-${3 * TICKS_PER_BEAT}-1-0: 9—`], ['2: 8']])
})

it('keeps the row of a resolution free of the next note’s own figures', () => {
  expect(
    figuresIn([
      { from: 0, beats: 1, marks: { figures: '4-3 r=1' } },
      { from: 1, beats: 1, marks: { figures: '7-6 5' } },
      { from: 2, beats: 6 },
    ])[0],
  ).toEqual(['#n-bass-0-1-0: 4—', `#n-bass-${TICKS_PER_BEAT}-1-0:  7— 5`, '2: 3', '2.5:  6 '])
})
