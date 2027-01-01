import { expect, it } from 'vitest'
import { midi, TICKS_PER_BEAT } from '@piano/music'
import { annotate } from './annotate'
import { notate } from './notate'

const TWO_VOICES = notate({
  key: { tonic: { letter: 'C', accidental: 0 }, minor: false },
  meter: '4/4',
  bars: [{ startTick: 0, beats: 4 }],
  notes: [
    {
      midi: midi(81),
      spelled: { letter: 'A', accidental: 0 },
      hand: 'rh',
      startTick: 0,
      durationTicks: 4 * TICKS_PER_BEAT,
    },
    {
      midi: midi(76),
      spelled: { letter: 'E', accidental: 0 },
      hand: 'rh',
      startTick: 2 * TICKS_PER_BEAT,
      durationTicks: 2 * TICKS_PER_BEAT,
      voice: 2,
    },
  ],
  chords: [],
})

it.each([
  { at: 0, voice: 0, where: 'the first voice' },
  { at: 2, voice: 1, where: 'the second voice, the only one with a note there' },
])('puts a mark on $where', ({ at, voice }) => {
  const mark = {
    at: at * TICKS_PER_BEAT,
    staff: 'treble',
    kind: 'dynamic',
    value: 'ff',
  } as const
  const marked = annotate(TWO_VOICES, [mark]).measures[0]?.staves.treble ?? []
  const found = marked.flatMap((each, index) =>
    each.events.flatMap((event) =>
      event.kind === 'notes' && event.marks?.dynamic === 'ff' ? [[index, event.tick]] : [],
    ),
  )
  expect(found).toEqual([[voice, mark.at]])
})

it('writes its words after the ones already there', () => {
  const text = (value: string) => ({ at: 0, staff: 'treble', kind: 'text', value }) as const
  const marked = annotate(TWO_VOICES, [text('dolce'), text('slower')])
  expect(marked.measures[0]?.staves.treble?.[0]?.events[0]).toMatchObject({
    marks: { text: 'dolce, slower' },
  })
})
