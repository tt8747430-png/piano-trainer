import { expect, it } from 'vitest'
import { C_MAJOR, midi, TICKS_PER_BEAT, type NoteMarks } from '@piano/music'
import { scoreToMei } from './mei'
import { notate } from './notate'
import type { TimedNote } from './types'

const BAR = 4 * TICKS_PER_BEAT

const sung = (startTick: number, durationTicks: number, marks?: NoteMarks): TimedNote => ({
  midi: midi(76),
  spelled: { letter: 'E', accidental: 0 },
  startTick,
  durationTicks,
  hand: 'rh',
  ...(marks ? { marks } : {}),
})

const withOssia = (ossia: readonly TimedNote[], bars?: { from: number; to: number }) =>
  scoreToMei(
    notate({
      key: C_MAJOR,
      meter: '4/4',
      bars: [0, 1].map((bar) => ({ startTick: bar * BAR, beats: 4 })),
      notes: [sung(0, BAR), sung(BAR, BAR)],
      ossia,
      chords: [],
    }),
    bars ? { bars } : {},
  )

it('hangs the marks of an ossia on its own small staff', () => {
  const marked: NoteMarks = {
    dynamic: 'f',
    text: 'solo',
    ornament: 'trill',
    octave: '8va',
    articulations: ['fermata'],
  }
  const mei = withOssia([sung(0, BAR / 2, marked), sung(BAR / 2, BAR / 2)])
  for (const name of ['dynam', 'dir', 'trill', 'octave', 'fermata']) {
    const [mark] = new RegExp(`<${name} [^>]*>`).exec(mei) ?? []
    expect(mark).toContain('startid="#o-n-treble-0-1-0"')
    expect(mark).not.toContain('staff=')
  }
})

it('ties a note of an ossia to the next line', () => {
  const held = [sung(0, 2 * BAR)]
  const tie = (from: number, to: number) => /<tie [^>]*>/.exec(withOssia(held, { from, to }))?.[0]
  expect(tie(0, 1)).toContain('startid="#o-n-treble-0-1-0" tstamp2="0m+5"')
  expect(tie(1, 2)).toContain(`tstamp="0" endid="#o-n-treble-${BAR}-1-0"`)
})
