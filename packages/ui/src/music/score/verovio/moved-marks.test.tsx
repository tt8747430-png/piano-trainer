import { expect, it } from 'vitest'
import { printedNote, midi, TICKS_PER_BEAT, type NoteMarks } from '@piano/music'
import { notate, type TimedNote } from '@piano/music/notation'
import '@/styles/index.css'
import { drawScore } from './draw'

const note = (beat: number, marks?: NoteMarks, high = beat === 2): TimedNote => ({
  midi: midi(high ? 79 : 72),
  spelled: { letter: high ? 'G' : 'C', accidental: 0 },
  hand: 'rh',
  startTick: beat * TICKS_PER_BEAT,
  durationTicks: TICKS_PER_BEAT,
  ...(marks ? { marks } : {}),
})

async function placeOf(kind: string, marks: NoteMarks) {
  const host = document.createElement('div')
  document.body.append(host)
  const score = notate({
    key: { tonic: { letter: 'C', accidental: 0 }, minor: false },
    meter: '4/4',
    bars: [{ startTick: 0, beats: 4 }],
    chords: [],
    notes: [
      note(0),
      note(1, marks),
      ...(marks.arpeggio ? [note(1, marks, true)] : []),
      note(2, marks.bracket ? marks : undefined),
      note(3),
    ],
  })
  const layout = await drawScore(
    score,
    host,
    { staves: ['treble'], scale: 1, fill: 600, fingers: false, names: false, spell: printedNote },
    new AbortController().signal,
  )
  host.remove()
  const mark = layout?.marks?.find((each) => each.kind === kind)
  if (!mark) throw new Error(`The ${kind} is drawn`)
  return mark
}

async function movedBy(kind: string, marks: NoteMarks) {
  const still = await placeOf(kind, marks)
  const moved = await placeOf(kind, { ...marks, offset: { [kind]: { x: 6, y: 4 } } })
  return [moved.left - still.left, moved.top - still.top].map(Math.round)
}

const MARKS: readonly (readonly [string, NoteMarks])[] = [
  ['glissando', { glissando: 'straight' }],
  ['glissando', { glissando: 'wavy' }],
  ['lv', { laissezVibrer: true }],
  ['arpeggio', { arpeggio: 'up' }],
  ['arpeggio', { arpeggio: 'nonarp' }],
  ['arpeggio', { arpeggio: 'curved' }],
  ['scoop', { articulations: ['scoop'] }],
  ['fall', { articulations: ['fall'] }],
  ['upright', { upright: 'upright-bracket-left' }],
  ['upright', { upright: 'brace-right' }],
  ['doit-wavy', { articulations: ['doit-wavy'] }],
  ['octave', { octave: '8va' }],
  ['bracket', { bracket: 'bracket' }],
]

it('moves every mark as far as a dynamic, in both directions', async () => {
  const dynamic = await movedBy('dynamic', { dynamic: 'f' })
  expect(dynamic[0]).toBeGreaterThan(0)
  expect(dynamic[1]).toBeLessThan(0)
  for (const [kind, marks] of MARKS)
    expect({ kind, by: await movedBy(kind, marks) }).toEqual({ kind, by: dynamic })
})
