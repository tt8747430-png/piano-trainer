import { describe, expect, it } from 'vitest'
import { chordDifficulty, nameChords, readingsFor } from './chord-finder'
import { keyNamed, playedKeys } from './testing'

const named = (played: string, key?: string) =>
  nameChords(playedKeys(played), key === undefined ? undefined : keyNamed(key)).map(
    (each) => each.symbol,
  )

describe('the chord namer, golden table', () => {
  it.each([
    ['C4 E4 G4', ['C']],
    ['E4 G4 C5', ['C/E']],
    ['C4 Eb4 G4', ['Cm']],
    ['C4 Eb4 Gb4', ['C°']],
    ['C4 E4 G#4', ['C+', 'E+/C', 'A♭+/C']],
    ['C4 F4 G4', ['Csus4', 'Fsus2/C']],
    ['C4 D4 G4', ['Csus2']],
    ['G3 B3 D4 F4', ['G7']],
    ['C4 E4 G4 B4', ['Cmaj7', 'Em/C']],
    ['C4 Eb4 G4 Bb4', ['Cm7', 'E♭6/C', 'E♭/C']],
    ['C4 Eb4 Gb4 Bb4', ['Cm7♭5', 'E♭m6/C', 'E♭m/C']],
    ['B3 D4 F4 Ab4', ['B°7', 'D°7/B', 'F°7/B']],
    ['A3 C4 E4 G4', ['Am7', 'C6/A', 'C/A']],
    ['C3 E4 G4 A4', ['C6', 'Am7/C']],
    ['C4 E4 Bb4', ['C7']],
    ['C4 E4 G4 D5', ['Cadd9']],
    ['C4 E4 G4 Bb4 D5', ['C9', 'Gm6/C']],
    ['C4 E4 G4 A4 D5', ['C6/9']],
    ['C4 Db4 E4 G4 Bb4', ['C7♭9']],
    ['C3 Bb3 E4 A4', ['C13']],
    ['G2 F3 A3 B3 E4', ['G13']],
    ['D3 G3 C4 F4', ['Dm11']],
    ['C3 E3 G3 B3 D4 F#4 A4', ['Cmaj13#11', 'D13/C', 'Am13/C']],
  ])('%s is %j', (played, expected) => {
    expect(named(played)).toEqual(expected)
  })

  it.each([
    ['F3 A3 C4', 'F', 'F'],
    ['Bb3 D4 F4', 'F', 'B♭'],
    ['F#3 A#3 C#4', 'F#', 'F#'],
    ['D#4 F#4 A#4', 'E', 'D#m'],
    ['Ab3 C4 Eb4 F#4', 'Cm', 'A♭7'],
  ])('%s in %s is first %s', (played, key, first) => {
    expect(named(played, key)[0]).toBe(first)
  })

  it('names a chord with no key by its plainest spelling', () => {
    expect(named('D#4 F#4 A#4')).toEqual(['E♭m'])
  })

  it('keeps the key’s spelling of the root: A♭ C D F♯ in C minor is A♭7♭5', () => {
    expect(named('Ab3 C4 D4 F#4', 'Cm')[0]).toBe('A♭7♭5')
  })
  it('keeps the key’s G♯: G♯ C E in E major is G♯+', () => {
    expect(named('G#3 C4 E4', 'E')[0]).toBe('G#+')
  })
  it('spells one pitch one way in one list: C E♭ G♭ A in E♭ offers no D♯°7', () => {
    expect(named('C4 Eb4 Gb4 A4', 'Eb')).not.toContain('D#°7/C')
  })

  it('roots a symmetric chord on the key’s leading tone: B D F G♯ in A minor is G♯°7/B', () => {
    expect(named('B3 D4 F4 G#4', 'Am')[0]).toBe('G#°7/B')
  })
  it('names a third as its triad, as Dorico does: C E is C, C E♭ is Cm', () => {
    expect(named('C4 E4')).toEqual(['C'])
    expect(named('C4 Eb4')).toEqual(['Cm'])
  })

  it('names a sixth as the triad above it, over the bass: C A is Am/C', () => {
    expect(named('C4 A4')).toEqual(['Am/C'])
    expect(named('C4 Ab4')).toEqual(['A♭/C'])
  })

  it('names a tritone shell as the seventh it implies: B F is G7', () => {
    expect(named('B3 F4')).toEqual(['G7'])
  })

  it('offers C9sus4 for C B♭ D F, after B♭/C', () => {
    expect(named('C3 Bb3 D4 F4')).toEqual(['B♭/C', 'C9sus4'])
  })

  it('offers the rootless reading a pianist means: B♭ D E A is also C13', () => {
    const read = named('Bb3 D4 E4 A4')
    expect(read[0]).not.toBe('C13')
    expect(read).toContain('C13')
  })

  it('names a cluster by the triad it fills: C D E is Cadd2, C D E♭ is Cm(add2)', () => {
    expect(named('C4 D4 E4')[0]).toBe('Cadd2')
    expect(named('C4 D4 Eb4')[0]).toBe('Cm(add2)')
  })

  it('names nothing for one note, a second or a seventh', () => {
    expect(named('C4')).toEqual([])
    expect(named('C4 D4')).toEqual([])
    expect(named('C4 B4')).toEqual([])
  })
})

describe('the chord namer, known gaps (each flips when its task fixes it)', () => {})

describe('chord names for a beginner, as Piano Companion’s level profiles', () => {
  const forBeginner = (played: string) =>
    readingsFor(nameChords(playedKeys(played)), 'beginner').map((each) => each.symbol)

  it('keeps the plain reading and drops the hard alternatives: C6 without Am7/C', () => {
    expect(named('C4 E4 G4 A4')).toContain('Am7/C')
    expect(forBeginner('C4 E4 G4 A4')).toEqual(['C6'])
  })

  it('always keeps the first reading, however hard', () => {
    expect(forBeginner('C4 E4 Bb4 D5 F#5 A5')[0]).toBe(named('C4 E4 Bb4 D5 F#5 A5')[0])
  })

  it('rates a reading harder with more tones, alterations, a slash bass or left-out tones', () => {
    const [plain] = nameChords(playedKeys('C4 E4 G4'))
    const [altered] = nameChords(playedKeys('C4 E4 Bb4 Db5'))
    expect(plain && chordDifficulty(plain)).toBe(1)
    expect(altered && plain && chordDifficulty(altered) > chordDifficulty(plain)).toBe(true)
  })
})

describe('the jazz alterations a lead sheet uses', () => {
  it('names 9♯11, maj7♭5 and 7(♯5,♯9) from their notes', () => {
    expect(named('C3 E4 G4 Bb4 D5 F#5')[0]).toBe('C9#11')
    expect(named('C4 E4 Gb4 B4')[0]).toBe('Cmaj7♭5')
    expect(named('C3 E4 G#4 Bb4 D#5')[0]).toBe('C7(#5,#9)')
  })
})

describe('suspended sevenths and the minor seventh flat nine', () => {
  it('names maj7sus4 and m7♭9 from their notes, and offers 7sus2 beside Gm/C', () => {
    expect(named('C4 F4 G4 B4')[0]).toBe('Cmaj7sus4')
    expect(named('C4 D4 G4 Bb4')).toContain('C7sus2')
    expect(named('C3 Eb4 G4 Bb4 Db5')[0]).toBe('Cm7♭9')
  })
})
