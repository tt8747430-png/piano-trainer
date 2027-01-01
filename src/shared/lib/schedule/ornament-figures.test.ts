import { describe, expect, it } from 'vitest'
import { C_MAJOR, midi, note, type BaroqueOrnament } from '@piano/music'
import { fullPlayback, widenedLevel } from '@piano/music/arrangement'
import { markedSounds } from './marks'
import type { NoteSound } from './schedule'

const MAIN: NoteSound = { kind: 'note', midi: midi(72), at: 0, duration: 1, velocity: 0.2 }
const TIMING = { key: C_MAJOR, thirtySecond: 0.0625, full: 1 }

describe('a delayed turn, as it is played', () => {
  it('holds the main note for half its length, then turns above it', () => {
    const played = markedSounds(MAIN, { ornament: 'delayed-turn' }, TIMING)
    expect(played.map((sound) => sound.midi)).toEqual([72, 74, 72, 71, 72])
    expect(played[0]?.duration).toBeCloseTo(0.5)
    expect(played[1]?.at).toBeCloseTo(0.5)
  })

  it('turns below first when inverted', () => {
    const played = markedSounds(MAIN, { ornament: 'delayed-inverted-turn' }, TIMING)
    expect(played.map((sound) => sound.midi)).toEqual([72, 71, 72, 74, 72])
  })
})

it('plays the notes under a trill line as trills', () => {
  const line = markedSounds(MAIN, { bracket: 'trill-line' }, TIMING)
  expect(line).toEqual(markedSounds(MAIN, { ornament: 'trill' }, TIMING))
})

describe('a schleifer, as it is played', () => {
  it('slides up by step from a third below into the note, on the beat', () => {
    const played = markedSounds(MAIN, { ornament: 'schleifer' }, TIMING)
    expect(played.map((sound) => sound.midi)).toEqual([69, 71, 72])
    expect(played[0]?.at).toBe(0)
    expect(played[2]?.duration).toBeGreaterThan(0.5)
  })
})

describe('the baroque ornaments', () => {
  it.each<[BaroqueOrnament, number[]]>([
    ['baroque-slide', [69, 71, 72]],
    ['baroque-trill-mordent', [74, 72, 74, 72, 74, 72, 71, 72]],
    ['baroque-slide-trill-bach', [71, 72, 74, 72, 74, 72, 74, 72, 71, 72]],
  ])('%s sounds the notes its sign stands for', (ornament, sounds) => {
    const played = markedSounds(MAIN, { ornament }, TIMING)
    expect(played.map((sound) => sound.midi)).toEqual(sounds)
  })
})

describe('playback options, as Dorico’s', () => {
  it('holds a staccato for the share the song asks', () => {
    const marks = { articulations: ['staccato' as const] }
    const standard = markedSounds(MAIN, marks, TIMING)
    const shorter = markedSounds(MAIN, marks, {
      ...TIMING,
      playback: fullPlayback({ staccatoLength: 30 }),
    })
    expect(standard[0]?.duration).toBeCloseTo(0.5)
    expect(shorter[0]?.duration).toBeCloseTo(0.3)
  })

  it('widens or narrows the dynamic range around mezzo-forte', () => {
    expect(widenedLevel(1.5, fullPlayback({ dynamicRange: 50 }))).toBeCloseTo(1.25)
    expect(widenedLevel(0.5, fullPlayback({ dynamicRange: 150 }))).toBeCloseTo(0.25)
    expect(widenedLevel(1.5, fullPlayback(undefined))).toBeCloseTo(1.5)
  })
})

it('plays the grace notes before the very first note one after the other, then the note', () => {
  const grace = [
    { midi: midi(69), spelled: note('A') },
    { midi: midi(71), spelled: note('B') },
  ]
  const [first, second, main] = markedSounds({ ...MAIN, at: 0 }, { grace }, TIMING)
  expect([first?.midi, second?.midi, main?.midi]).toEqual([69, 71, 72])
  expect(first?.at).toBe(0)
  expect(second?.at).toBeGreaterThan(0)
  expect(main?.at).toBeGreaterThan(second?.at ?? 0)
  expect((main?.at ?? 0) + (main?.duration ?? 0)).toBeCloseTo(MAIN.duration)
})
