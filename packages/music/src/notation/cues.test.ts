import { expect, it } from 'vitest'
import { C_MAJOR, midi, TICKS_PER_BEAT } from '@piano/music'
import { cuedMusic, restingCues } from './cues'
import { scoreToMei } from './mei'
import { notate } from './notate'
import type { NamedCue, TimedMusic, TimedNote } from './types'

const BAR = 4 * TICKS_PER_BEAT
const sung = (staff: number, bar: number, pitch: number): TimedNote => ({
  midi: midi(pitch),
  spelled: { letter: 'C', accidental: 0 },
  startTick: bar * BAR,
  durationTicks: BAR,
  hand: 'staff',
  staff,
  lyrics: [{ text: 'la', hyphen: false, held: 0 }],
})
const music: TimedMusic = {
  key: C_MAJOR,
  meter: '4/4',
  bars: [0, 1, 2].map((bar) => ({ startTick: bar * BAR, beats: 4 })),
  notes: [sung(0, 0, 60), sung(0, 1, 62), sung(0, 2, 64), sung(1, 2, 48)],
  chords: [],
  staves: [{ clef: 'treble' }, { clef: 'bass' }],
}
const added = (cues: readonly NamedCue[]) =>
  cuedMusic(music, restingCues(music, cues)).notes.slice(music.notes.length)

it('writes another player’s bars small in the resting staff, without the words', () => {
  const [cue, ...more] = added([{ staff: 'staff1', from: 'staff0', first: 1, last: 1 }])
  expect(more).toEqual([])
  expect(cue).toMatchObject({ staff: 1, midi: 62, marks: { cue: true } })
  expect(cue?.lyrics).toBeUndefined()
})

it('leaves the bars where the player has notes', () => {
  const cues = added([{ staff: 'staff1', from: 'staff0', first: 1, last: 2 }])
  expect(cues.map((n) => n.startTick)).toEqual([BAR])
})

it('changes nothing without cues', () => {
  expect(cuedMusic(music, [])).toBe(music)
})

it('is drawn in the part that asks for it, and not in the full score', () => {
  const cues = [{ staff: 'staff1', from: 'staff0', first: 1, last: 1 }] as const
  const part = JSON.stringify(notate(music, { staves: ['staff1'], cues }).measures[1])
  expect(part).toContain('"cue":true')
  expect(JSON.stringify(notate(music).measures)).not.toContain('"cue":true')
})

it('names the voice where its cue begins to sound', () => {
  const cues = [{ staff: 'staff1', from: 'staff0', first: 1, last: 2, name: 'Tenor 1' }] as const
  const labels = notate(music, { staves: ['staff1'], cues }).measures.map((each) => each.labels)
  expect(labels).toEqual([
    undefined,
    [{ staff: 'staff1', tick: BAR, text: 'Tenor 1', kind: 'cue' }],
    undefined,
  ])
})

it('keeps the part’s own bar rest under the cue, whose stems point up', () => {
  const cues = [{ staff: 'staff1', from: 'staff0', first: 1, last: 1 }] as const
  const voices = notate(music, { staves: ['staff1'], cues }).measures[1]?.staves.staff1
  expect(voices?.map((voice) => voice.events.map((event) => event.kind))).toEqual([
    ['notes'],
    ['rest'],
  ])
  expect(voices?.map((voice) => voice.stem)).toEqual(['up', 'down'])
  expect(voices?.map((voice) => voice.cue)).toEqual([true, undefined])
})

it('ends a cue’s long note where the part plays again', () => {
  const long = { ...sung(0, 1, 62), durationTicks: 2 * BAR }
  const notes = [long, sung(1, 2, 48)]
  const cue = { staff: 'staff1', from: 'staff0', first: 0, last: 1 } as const
  const whole = { ...music, notes }
  const [, , small] = cuedMusic(whole, restingCues(whole, [cue])).notes
  expect(small?.durationTicks).toBe(BAR)
})

it('begins a cue with the part of a held note that sounds in it', () => {
  const notes = [{ ...sung(0, 0, 62), durationTicks: 2 * BAR }, sung(1, 0, 48)]
  const cue = { staff: 'staff1', from: 'staff0', first: 1, last: 1, name: 'Tenor 1' } as const
  const bar = notate({ ...music, notes }, { staves: ['staff1'], cues: [cue] }).measures[1]
  expect(bar?.staves.staff1?.[0]?.events).toMatchObject([
    { kind: 'notes', tick: BAR, notes: [{ midi: 62 }] },
  ])
  expect(bar?.labels?.map(({ tick }) => tick)).toEqual([BAR])
})

it('goes on over the start of a line without its name, its held note tied', () => {
  const notes = [{ ...sung(0, 0, 62), startTick: -BAR, durationTicks: 2 * BAR }]
  const cue = { staff: 'staff1', from: 'staff0', first: -1, last: 1, name: 'Tenor 1' } as const
  const line = { ...music, notes, continued: true }
  const [bar] = notate(line, { staves: ['staff1'], cues: [cue] }).measures
  expect(bar?.labels).toBeUndefined()
  expect(bar?.staves.staff1?.[0]?.events).toMatchObject([{ notes: [{ midi: 62 }] }])
  expect(JSON.stringify(bar?.staves.staff1?.[0]?.events)).toContain('tie')
})

it('is named once, where its first note sounds', () => {
  const notes = [sung(0, 1, 62), sung(1, 2, 48), sung(0, 3, 64)]
  const bars = [0, 1, 2, 3].map((bar) => ({ startTick: bar * BAR, beats: 4 }))
  const cue = { staff: 'staff1', from: 'staff0', first: 0, last: 3, name: 'Tenor 1' } as const
  expect(restingCues({ bars, notes }, [cue])).toEqual([
    { staff: 'staff1', from: 'staff0', first: 1, last: 1, name: 'Tenor 1' },
    { staff: 'staff1', from: 'staff0', first: 3, last: 3 },
  ])
})

it('keeps two voices of one staff apart, each with its own stems, over the part’s rest', () => {
  const half = { durationTicks: BAR / 2, voice: 2 } as const
  const notes = [
    sung(0, 1, 72),
    { ...sung(0, 1, 64), ...half },
    { ...sung(0, 1, 65), ...half, startTick: BAR * 1.5 },
  ]
  const cues = [{ staff: 'staff1', from: 'staff0', first: 1, last: 1 }] as const
  const voices = notate({ ...music, notes }, { staves: ['staff1'], cues }).measures[1]?.staves
    .staff1
  expect(
    voices?.map(({ stem, cue, events }) => [
      stem,
      cue,
      events.map((event) => (event.kind === 'rest' ? 'rest' : event.notes.map((n) => n.midi))),
    ]),
  ).toEqual([
    ['up', true, [[72]]],
    ['down', true, [[64], [65]]],
    ['down', undefined, ['rest']],
  ])
})

it.each([
  ['high notes', { midi: midi(64), letter: 'E' }, 2],
  ['low notes', { midi: midi(47), letter: 'B' }, -6],
] as const)('puts the part’s rest under the stems of a two-voice cue with %s', (_, low, loc) => {
  const notes = [
    sung(0, 1, 72),
    { ...sung(0, 1, low.midi), spelled: { letter: low.letter, accidental: 0 }, voice: 2 },
  ] as const
  const cues = [{ staff: 'staff1', from: 'staff0', first: 1, last: 1 }] as const
  const mei = scoreToMei(notate({ ...music, notes }, { staves: ['staff1'], cues }))
  expect(mei).toMatch(new RegExp(`<mRest xml:id="[^"]*" loc="${loc}"/>`))
})
