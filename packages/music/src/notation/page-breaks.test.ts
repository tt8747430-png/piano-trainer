import { expect, it } from 'vitest'
import {
  C_MAJOR,
  midi,
  TICKS_PER_BEAT,
  type Letter,
  type NoteMarks,
  type PlacedSpan,
} from '@piano/music'
import { scoreToMei } from './mei'
import { notate } from './notate'
import type { TimedNote } from './types'

const BEAT = TICKS_PER_BEAT
const BREAK = 1
const LOW = [69, 'A'] as const
const HIGH = [81, 'A'] as const

const twoBars = (
  [first, second]: readonly (readonly [number, Letter])[],
  more: { readonly spans?: readonly PlacedSpan[]; readonly marks?: NoteMarks },
) =>
  notate({
    key: C_MAJOR,
    meter: '4/4',
    bars: [0, 4].map((beat) => ({ startTick: beat * BEAT, beats: 4 })),
    notes: Array.from({ length: 8 }, (_, beat): TimedNote => {
      const [key, letter] = (beat < 4 ? first : second) ?? LOW
      return {
        midi: midi(key),
        spelled: { letter, accidental: 0 },
        hand: 'rh',
        startTick: beat * BEAT,
        durationTicks: BEAT,
        ...(more.marks ? { marks: more.marks } : {}),
      }
    }),
    spans: more.spans ?? [],
    chords: [],
  })

const pagesOf = (score: ReturnType<typeof twoBars>, name: string) =>
  [
    { from: 0, to: BREAK },
    { from: BREAK, to: 2 },
  ].map((bars) =>
    (scoreToMei(score, { bars }).match(new RegExp(`<${name} [^>]*>`, 'g')) ?? []).map((element) =>
      element.replace(/^<\w+ xml:id="[^"]*" staff="1" | ?\/?>$/g, ''),
    ),
  )

const across = { hand: 'rh', from: 0, to: 7 * BEAT } as const
const FIRST = 'startid="#n-treble-0-1-0"'
const LAST = `endid="#n-treble-${7 * BEAT}-1-0"`

it('draws a slur over a page break on both pages, curved to one side', () => {
  const score = twoBars([LOW, HIGH], { spans: [{ kind: 'slur', ...across }] })
  expect(pagesOf(score, 'slur')).toEqual([
    [`${FIRST} tstamp2="0m+5" curvedir="above"`],
    [`tstamp="0" ${LAST} curvedir="above"`],
  ])
})

it('draws a hairpin over a page break on both pages, its word on the first', () => {
  const hairpin = { kind: 'hairpin', form: 'cresc', poco: true, ...across } as const
  const score = twoBars([LOW, LOW], { spans: [hairpin] })
  expect(pagesOf(score, 'hairpin')).toEqual([
    [`form="cres" ${FIRST} tstamp2="0m+5"`],
    [`form="cres" tstamp="0" ${LAST}`],
  ])
  expect(pagesOf(score, 'dir').map((words) => words.length)).toEqual([1, 0])
})

it.each(['octave', 'bracketSpan'])('draws an %s over a page break on both pages', (line) => {
  const score = twoBars([HIGH, HIGH], { marks: { octave: '8va', bracket: 'line' } })
  const ends = (bar: number) =>
    `startid="#n-treble-${bar * 4 * BEAT}-1-0" endid="#n-treble-${(bar * 4 + 3) * BEAT}-1-0"`
  const pages = pagesOf(score, line)
  expect(pages.map((lines) => lines.length)).toEqual([1, 1])
  pages.forEach(([drawn], bar) => expect(drawn).toContain(ends(bar)))
})

it.each(['line', 'trill-line'] as const)('draws a %s over one note to its end', (bracket) => {
  const alone = notate({
    key: C_MAJOR,
    meter: '4/4',
    bars: [{ startTick: 0, beats: 4 }],
    notes: [
      {
        midi: midi(81),
        spelled: { letter: 'A', accidental: 0 },
        hand: 'rh',
        startTick: 0,
        durationTicks: 2 * BEAT,
        marks: { bracket },
      },
    ],
    chords: [],
  })
  expect(scoreToMei(alone)).toContain('startid="#n-treble-0-1-0" tstamp2="0m+3"')
})
