import { describe, expect, it } from 'vitest'
import { C_MAJOR, midi, type Midi } from '@piano/music'
import { chordOfKeys, chordStruck, judgeBar, type BarToJudge } from './judge'
import { jamPool, type JamChord } from './pool'

const POOL = jamPool(C_MAJOR, ['triads', 'sevenths'])
const chord = (degree: number, size: 3 | 4): JamChord => {
  const found = POOL.filter((each) => each.degree === degree)[size === 3 ? 0 : 1]
  if (!found) throw new Error(`no chord on ${degree}`)
  return found
}
const keys = (...numbers: number[]): Midi[] => numbers.map(midi)
const TEMPO = 60
const DOWNBEAT = 10
const ON_BEAT = 100
const strike = (at: number, ...numbers: number[]) =>
  numbers.map((number) => ({ midi: midi(number), at }))

const bar = (change: Partial<BarToJudge>) =>
  judgeBar({
    asked: chord(0, 3),
    pool: POOL,
    previous: null,
    notes: [],
    downbeat: DOWNBEAT,
    tempo: TEMPO,
    onBeat: ON_BEAT,
    ...change,
  })

describe('chordStruck', () => {
  it('takes any voicing, inversion and doubling of the chord', () => {
    expect(chordStruck(chord(0, 3), keys(52, 60, 67, 72, 76))).toBe(true)
  })

  it('refuses a note outside the chord', () => {
    expect(chordStruck(chord(0, 3), keys(60, 64, 67, 69))).toBe(false)
  })

  it('lets a 7th chord leave out its 5th, never its 3rd or 7th', () => {
    expect(chordStruck(chord(4, 4), keys(55, 59, 65))).toBe(true)
    expect(chordStruck(chord(4, 4), keys(55, 62, 65))).toBe(false)
    expect(chordStruck(chord(0, 3), keys(60, 64))).toBe(false)
  })
})

describe('chordOfKeys', () => {
  it('names the fullest chord of the pool the keys make', () => {
    expect(chordOfKeys(POOL, keys(57, 60, 64, 67))).toEqual(chord(5, 4))
    expect(chordOfKeys(POOL, keys(57, 60, 64))).toEqual(chord(5, 3))
    expect(chordOfKeys(POOL, keys(60, 61, 64))).toBeNull()
  })

  it('hears two chords of the same notes by the lowest key, else as the one not just played', () => {
    const sus = jamPool(C_MAJOR, ['sus'])
    const heard = (played: Midi[], previous: number | null = null) =>
      chordOfKeys(sus, played, previous)?.degree
    expect(heard(keys(60, 65, 67))).toBe(0)
    expect(heard(keys(53, 55, 60))).toBe(3)
    expect(heard(keys(55, 60, 65), 0)).toBe(3)
    expect(heard(keys(55, 60, 65), 3)).toBe(0)
  })
})

describe('judgeBar, following the chords', () => {
  it('marks the chord shown, struck on the beat, as on time', () => {
    expect(bar({ notes: strike(DOWNBEAT + 0.05, 60, 64, 67) })).toMatchObject({
      mark: 'onTime',
      by: 50,
    })
  })

  it('counts a strike up to half a beat early for the coming chord', () => {
    expect(bar({ notes: strike(DOWNBEAT - 0.4, 60, 64, 67) })).toMatchObject({
      mark: 'early',
      by: -400,
    })
  })

  it('gives no grace past half a beat early', () => {
    expect(bar({ notes: strike(DOWNBEAT - 0.6, 60, 64, 67) }).mark).toBe('missed')
  })

  it('marks a strike up to half a beat late as late, and after that as missed', () => {
    expect(bar({ notes: strike(DOWNBEAT + 0.3, 60, 64, 67) }).mark).toBe('late')
    expect(bar({ notes: strike(DOWNBEAT + 0.5, 60, 64, 67) }).mark).toBe('missed')
  })

  it('marks another chord as wrong', () => {
    expect(bar({ notes: strike(DOWNBEAT, 57, 60, 64) })).toMatchObject({
      mark: 'wrong',
      played: chord(5, 3),
    })
  })
})

describe('judgeBar, your own chords', () => {
  it('takes any chord of the pool', () => {
    expect(bar({ asked: null, notes: strike(DOWNBEAT, 53, 57, 60) })).toMatchObject({
      mark: 'onTime',
      played: chord(3, 3),
    })
  })

  it('refuses the same degree twice in a row, in any of its chords', () => {
    expect(
      bar({ asked: null, previous: 3, notes: strike(DOWNBEAT, 53, 57, 60, 64) }),
    ).toMatchObject({ mark: 'again', played: chord(3, 4) })
  })

  it('marks a chord outside the key as wrong', () => {
    expect(bar({ asked: null, notes: strike(DOWNBEAT, 62, 66, 69) }).mark).toBe('wrong')
  })
})
