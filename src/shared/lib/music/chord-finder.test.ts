import { describe, expect, it } from 'vitest'
import { nameChords } from './chord-finder'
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

  it('names nothing for fewer than three notes', () => {
    expect(named('C4 E4')).toEqual([])
  })
})

describe('the chord namer, known gaps (each flips when its task fixes it)', () => {
  it.fails(
    'roots a symmetric chord on the key’s leading tone: B D F G♯ in A minor is G♯°7/B',
    () => {
      expect(named('B3 D4 F4 G#4', 'Am')[0]).toBe('G#°7/B')
    },
  )
  it.fails('keeps the key’s spelling of the root: A♭ C D F♯ in C minor is A♭7♭5', () => {
    expect(named('Ab3 C4 D4 F#4', 'Cm')[0]).toBe('A♭7♭5')
  })
  it.fails('keeps the key’s G♯: G♯ C E in E major is G♯+', () => {
    expect(named('G#3 C4 E4', 'E')[0]).toBe('G#+')
  })
  it.fails('spells one pitch one way in one list: C E♭ G♭ A in E♭ offers no D♯°7', () => {
    expect(named('C4 Eb4 Gb4 A4', 'Eb')).not.toContain('D#°7/C')
  })
  it.fails('names a dyad as Dorico does: C E is C', () => {
    expect(named('C4 E4')).toEqual(['C'])
  })
  it.fails('offers C9sus4 for C B♭ D F', () => {
    expect(named('C3 Bb3 D4 F4')).toContain('C9sus4')
  })
})
