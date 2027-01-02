import { expect, it } from 'vitest'
import { midi, note, TICKS_PER_BEAT, type MidBarline } from '@piano/music'
import { scoreToMei } from './mei'
import { notate } from './notate'

const spelled = note('C')

const printed = (at: number, barline: MidBarline['barline'], beats: number) =>
  scoreToMei(
    notate({
      key: { tonic: note('C'), minor: false },
      meter: '4/4',
      bars: [{ startTick: 0, beats: 4, midBarlines: [{ at: at * TICKS_PER_BEAT, barline }] }],
      notes: Array.from({ length: 4 / beats }, (_, i) => ({
        hand: 'rh' as const,
        midi: midi(72),
        spelled,
        startTick: i * beats * TICKS_PER_BEAT,
        durationTicks: beats * TICKS_PER_BEAT,
      })),
      chords: [],
    }),
  )

it('stands before the note at its place, and the empty staff rests on both sides of it', () => {
  const mei = printed(2, 'double', 1)
  expect(mei.match(/<barLine[^>]+form="dbl"/g)).toHaveLength(2)
  expect(mei).toMatch(/<rest[^>]*dur="2"[^>]*\/><barLine[^>]*\/><rest[^>]*dur="2"/)
  expect(mei).not.toContain('<mRest')
})

it('ends the beam before it', () => {
  const beamed = (mei: string) => mei.match(/<beam[ >]/g)?.length
  expect(beamed(printed(1, 'dashed', 0.5))).toBe(3)
  expect(beamed(printed(2, 'dashed', 0.5))).toBe(2)
})

it('says that it is a tick, for the drawing to shorten', () => {
  expect(printed(2, 'tick', 1)).toMatch(/<barLine[^>]+form="single" type="tick"/)
})

it('ends the tuplet before it, and the next notes open one of their own', () => {
  const mei = printed(1 / 3, 'dashed', 1 / 3)
  expect(mei.match(/<barLine[^>]+form="dashed"/g)).toHaveLength(2)
  for (const [tuplet] of mei.matchAll(/<tuplet .*?<\/tuplet>/g))
    expect(tuplet).not.toContain('barLine')
})
