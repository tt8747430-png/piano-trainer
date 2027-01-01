import { describe, expect, it } from 'vitest'
import { midi } from '@piano/music'
import type { NoteSound } from '@/shared/lib/schedule'
import { hasPracticeTracks, monoAtFullLevel, practiceGain, practiceParts } from './practice-tracks'

const staff = (place: number, voice?: 2) => ({
  hand: 'staff' as const,
  staff: place,
  ...(voice ? { voice } : {}),
})

describe('practiceParts', () => {
  it('gives each staff of an open choir score a track, and the piano one', () => {
    expect(
      practiceParts(
        [staff(0), staff(1), { hand: 'rh' }, { hand: 'lh' }],
        [{ name: 'Soprano' }, { name: 'Alto' }, { name: 'Silent' }],
      ),
    ).toEqual([{ kind: 'staff', place: 0 }, { kind: 'staff', place: 1 }, { kind: 'piano' }])
  })

  it('takes two voices on one staff apart, by name where the staff names them', () => {
    expect(
      practiceParts(
        [staff(0), staff(0, 2), staff(1), staff(1, 2)],
        [{ name: 'Soprano, Alto' }, { name: 'Men' }],
      ),
    ).toEqual([
      { kind: 'voice', place: 0, voice: 1, sings: 'soprano' },
      { kind: 'voice', place: 0, voice: 2, sings: 'alto' },
      { kind: 'voice', place: 1, voice: 1 },
      { kind: 'voice', place: 1, voice: 2 },
    ])
  })

  it('counts an extra piano staff as the piano', () => {
    const extra = { ...staff(1), plays: 'rh' as const }
    expect(practiceParts([staff(0), extra, { hand: 'lh' }], [{ name: 'Flute' }, {}])).toEqual([
      { kind: 'staff', place: 0 },
      { kind: 'piano' },
    ])
  })

  it('keeps a named voice that divides for a moment on one track', () => {
    expect(practiceParts([staff(0), staff(0, 2)], [{ name: 'Soprano' }])).toEqual([
      { kind: 'staff', place: 0 },
    ])
  })
})

it.each([
  ['a melody over the piano', [{}], true],
  ['the piano alone', [], false],
  ['a third staff of the piano', [{ extra: { hand: 'rh', side: 'above', bars: [] } }], false],
] as const)('offers practice tracks or not by the staves: %s', (_, staves, offered) => {
  expect(hasPracticeTracks(staves)).toBe(offered)
})

describe('practiceGain', () => {
  const sound = (over: Partial<NoteSound>): NoteSound => ({
    kind: 'note',
    midi: midi(60),
    at: 0,
    duration: 1,
    velocity: 0.5,
    ...over,
  })

  it('plays an extra piano staff with the piano', () => {
    const extra = sound({ part: 'staff', plays: 'rh', staff: 1 })
    expect(practiceGain({ kind: 'piano' })(extra)).toBe(1)
    expect(practiceGain({ kind: 'staff', place: 1 })(extra)).toBeLessThan(1)
  })

  it('keeps the learner’s voice at full strength and the rest soft', () => {
    const alto = practiceGain({ kind: 'voice', place: 0, voice: 2 })
    expect(alto(sound({ part: 'staff', staff: 0, voice: 2 }))).toBe(1)
    for (const other of [
      sound({ part: 'staff', staff: 0 }),
      sound({ part: 'staff', staff: 1, voice: 2 }),
      sound({ part: 'rh', voice: 2 }),
    ])
      expect(alto(other)).toBeLessThan(0.5)
    expect(practiceGain({ kind: 'piano' })(sound({ part: 'lh' }))).toBe(1)
  })
})

describe('monoAtFullLevel', () => {
  it('joins the channels and raises a quiet track, and leaves silence silent', () => {
    const quiet = [new Float32Array([0.01, -0.02]), new Float32Array([0.01, -0.02])]
    const [half, full] = monoAtFullLevel(quiet)
    expect(half).toBeCloseTo(0.45)
    expect(full).toBeCloseTo(-0.9)
    expect([...monoAtFullLevel([new Float32Array(2)])]).toEqual([0, 0])
  })
})
