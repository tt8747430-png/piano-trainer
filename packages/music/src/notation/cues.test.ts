import { expect, it } from 'vitest'
import { C_MAJOR, midi, TICKS_PER_BEAT } from '@piano/music'
import { cuedMusic } from './cues'
import { notate } from './notate'
import type { TimedMusic, TimedNote } from './types'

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
const added = (cues: Parameters<typeof cuedMusic>[1]) =>
  cuedMusic(music, cues).notes.slice(music.notes.length)

it('writes another player’s bars small in the resting staff, without the words', () => {
  const [cue, ...more] = added([{ staff: 'staff1', from: 'staff0', first: 1, last: 1 }])
  expect(more).toEqual([])
  expect(cue).toMatchObject({ staff: 1, midi: 62, voice: 2, marks: { cue: true } })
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
  const [, , small] = cuedMusic({ ...music, notes }, [cue]).notes
  expect(small?.durationTicks).toBe(BAR)
})
