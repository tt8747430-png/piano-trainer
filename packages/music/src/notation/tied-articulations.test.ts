import { expect, it } from 'vitest'
import { C_MAJOR, midi, TICKS_PER_BEAT, type Articulation, type NoteMarks } from '@piano/music'
import { scoreToMei } from './mei'
import { notate } from './notate'

const BAR = 4 * TICKS_PER_BEAT

const LAST_BEAT = BAR - TICKS_PER_BEAT

const meiOf = (beats: number, marks: NoteMarks) =>
  scoreToMei(
    notate({
      key: C_MAJOR,
      meter: '4/4',
      bars: [0, 1].map((bar) => ({ startTick: bar * BAR, beats: 4 })),
      notes: [
        {
          midi: midi(74),
          spelled: { letter: 'D', accidental: 0 },
          startTick: BAR - TICKS_PER_BEAT,
          durationTicks: beats * TICKS_PER_BEAT,
          hand: 'rh',
          marks,
        },
        {
          midi: midi(79),
          spelled: { letter: 'G', accidental: 0 },
          startTick: LAST_BEAT + beats * TICKS_PER_BEAT,
          durationTicks: TICKS_PER_BEAT,
          hand: 'rh',
        },
      ],
      chords: [],
    }),
  )

const drawn = (beats: number, articulations: readonly Articulation[]) => {
  const mei = meiOf(beats, { articulations })
  return [...mei.matchAll(/<note xml:id="n-treble-(\d+)-1-0"[^>]*>(.*?)<\/note>/g)].map(
    ([, tick, inside]) => [
      Number(tick) / TICKS_PER_BEAT,
      [...(inside ?? '').matchAll(/<artic xml:id="([^"]*)" artic="(\w+)"/g)].map(
        ([, id, artic]) => `${artic} ${id?.includes(`-${BAR - TICKS_PER_BEAT}-`)}`,
      ),
    ],
  )
}

it('draws an accent at the start of a tied note and a staccato at its end, both the same note’s', () => {
  expect(drawn(2, ['accent', 'staccato', 'tenuto'])).toEqual([
    [3, ['acc true']],
    [4, ['stacc true', 'ten true']],
  ])
})

it('keeps them all on a note written as one', () => {
  expect(drawn(1, ['accent', 'staccato'])).toEqual([[3, ['acc true', 'stacc true']]])
})

it('holds a tied note at its last head and breathes after it', () => {
  const mei = meiOf(2, { articulations: ['fermata', 'breath'] })
  expect(mei).toContain(`startid="#n-treble-${BAR}-1-0" place="above"`)
  const [, second = ''] = mei.split('</measure>')
  expect(second).toContain('<breath ')
  expect(mei.match(/<(fermata|breath) /g)).toHaveLength(2)
})

it.each([
  ['as one head', 1, LAST_BEAT],
  ['as two tied heads', 2, BAR],
])('slides from the last head of a note written %s to the next note', (_, beats, from) => {
  const [line, ...more] = meiOf(beats, { glissando: 'wavy' }).match(/<gliss [^>]*>/g) ?? []
  expect(more).toEqual([])
  expect(line).toContain(`startid="#n-treble-${from}-1-0"`)
  expect(line).toContain(`endid="#n-treble-${LAST_BEAT + beats * TICKS_PER_BEAT}-1-0"`)
  expect(line).toContain(`-${LAST_BEAT}-`)
})

it('stands an accent where the sign of a portato is drawn, in one piece', () => {
  expect(drawn(1, ['portato'])).toEqual([[3, ['acc true']]])
})
