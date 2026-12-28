import { expect, it } from 'vitest'
import { C_MAJOR, midi, note, TICKS_PER_BEAT, type NoteMarks } from '@piano/music'
import { scoreToMei } from './mei'
import { notate } from './notate'

const GRACE: NoteMarks = { grace: [{ midi: midi(71), spelled: note('B') }] }

function broken(second: { readonly marks?: NoteMarks; readonly chord?: true }) {
  const at = (index: number, pitch: 'C' | 'E', marks?: NoteMarks) => ({
    midi: midi(pitch === 'C' ? 72 : 76),
    spelled: note(pitch),
    hand: 'rh' as const,
    startTick: (index * TICKS_PER_BEAT) / 4,
    durationTicks: TICKS_PER_BEAT / 4,
    ...(marks ? { marks } : {}),
  })
  const mei = scoreToMei(
    notate({
      key: C_MAJOR,
      meter: '1/4',
      bars: [{ startTick: 0, beats: 1 }],
      notes: [
        at(0, 'C'),
        at(1, 'C', second.marks),
        ...(second.chord ? [at(1, 'E')] : []),
        at(2, 'C', { beam: 'secondary' }),
        at(3, 'C'),
      ],
      chords: [],
    }),
  )
  return [...mei.matchAll(/<(?:note|chord) [^>]*breaksec="1"[^>]*>/g)].map(
    ([tag]) => /xml:id="([^"]+)"/.exec(tag)?.[1],
  )
}

it.each([
  ['a note', {}, 'n-treble-2520-1-0'],
  ['a chord, not its notes', { chord: true }, 'c-treble-2520-1'],
  ['the note, not its grace note', { marks: GRACE }, 'n-treble-2520-1-0'],
] as const)('a split secondary beam breaks after %s', (_, second, expected) => {
  expect(broken(second)).toEqual([expected])
})
