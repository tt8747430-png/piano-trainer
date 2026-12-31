import { expect, it } from 'vitest'
import { noteName, parseNoteInOctave } from './note'
import { spellPassage, type PassageNote } from './spell-passage'
import { chordsNamed, keyNamed } from './testing'

const placed = (key: string, text: string, chord?: string): PassageNote[] =>
  text.split(' | ').flatMap((bar, index) =>
    bar.split(' ').flatMap((onset, beat) =>
      onset.split('+').map((name) => {
        const read = parseNoteInOctave(name)
        if (!read) throw new Error(`not a note: ${name}`)
        const at = index * 100 + beat
        return {
          midi: read.midi,
          spelled: read.note,
          at,
          until: at + 1,
          bar: index,
          line: 'rh',
          key: keyNamed(key),
          ...(chord === undefined ? {} : { chord: chordsNamed(chord)[0] }),
        }
      }),
    ),
  )

const names = (notes: readonly PassageNote[]) =>
  spellPassage(notes)
    .map((each) => noteName(each))
    .join(' ')

it.each([
  [
    'a chromatic scale up in C',
    'C',
    'C4 Db4 D4 Eb4 E4 F4 | Gb4 G4 Ab4 A4 Bb4 B4 C5',
    'C C# D D# E F F# G G# A A# B C',
  ],
  [
    'a chromatic scale down in C',
    'C',
    'C5 B4 A#4 A4 G#4 G4 | F#4 F4 E4 D#4 D4 C#4 C4',
    'C B B♭ A A♭ G G♭ F E E♭ D D♭ C',
  ],
  ['D7 in C, struck', 'C', 'D4+Gb4+A4+C5', 'D F# A C'],
  ['D7 in C, broken', 'C', 'D4 Gb4 A4 C5 A4 Gb4 D4', 'D F# A C A F# D'],
  ['a repeated leading note', 'C', 'Ab4 Ab4 Ab4 A4', 'G# G# G# A'],
  [
    'a passage in A flat',
    'Ab',
    'G#4 A#4 C5 C#5 D5 D#5 | E5 F5 E5 D#5',
    'A♭ B♭ C D♭ D E♭ E F F♭ E♭',
  ],
  [
    'a melodic minor scale',
    'Am',
    'A4 B4 C5 D5 E5 Gb5 Ab5 A5 | G5 F5 E5',
    'A B C D E F# G# A G F E',
  ],
  ['a line falling from the tonic in minor', 'Cm', 'C5 B4 A#4 A4 G#4 G4', 'C B B♭ A A♭ G'],
  ['a leading note the key writes as a double sharp', 'G#m', 'G#4 G4 G#4', 'G# F𝄪 G#'],
  ['no other double accidental', 'Ab', 'Bb4 A4 Ab4', 'B♭ A A♭'],
  ['a minor triad outside the key', 'C', 'D#4+F#4+A#4', 'E♭ G♭ B♭'],
  ['a major third under a note of the key', 'C', 'Ab4+B4+Eb5', 'G# B D#'],
  ['one pitch in one bar', 'C', 'Ab4 A4 D4 Ab4 D4', 'G# A D G# D'],
])('spells %s', (_, key, written, spelt) => {
  expect(names(placed(key, written))).toBe(spelt)
})

it.each([
  ['a rising line', 'Db', 'C4 C#4 D4 F4', 'C D♭ D F'],
  ['a note of the key', 'Abm', 'G#4 B4 D#5', 'A♭ C♭ E♭'],
  ['a diminished seventh', 'C#dim7', 'C#4 E4 G4 A#4', 'C# E G B♭'],
])('lets the chord symbol name %s', (_, chord, written, spelt) => {
  expect(names(placed('C', written, chord))).toBe(spelt)
})

it('leaves a fixed note as written, and spells the others to agree with it', () => {
  const [low, high] = placed('C', 'D#4+Bb4')
  if (!low || !high) throw new Error('two notes were placed')
  expect(names([{ ...low, fixed: true }, high])).toBe('D# A#')
})

it('writes a tied note as the note it is tied to', () => {
  const [first, second] = placed('C', 'Db4 | Db4 | D4')
  if (!first || !second) throw new Error('two notes were placed')
  const [flat] = chordsNamed('Db')
  expect(
    names([
      { ...first, chord: flat },
      { ...second, tied: true },
    ]),
  ).toBe('D♭ D♭')
})

it('lets a line move freely over a note that is held, but not over a leap', () => {
  const [bass] = placed('C', 'C3')
  if (!bass) throw new Error('a note was placed')
  const held = { ...bass, until: 9, line: 'lh' }
  expect(names([held, ...placed('C', 'D4 Eb4 E4')])).toBe('C D D# E')
  expect(names([held, ...placed('C', 'G4 D#4 G4')])).toBe('C G E♭ G')
})

it('keeps a rising line over a chord struck under it, and agrees with that chord where no line leads', () => {
  const struck = (text: string) => placed('C', text).map((each) => ({ ...each, line: 'lh' }))
  expect(names([...struck('C3+E3+G3'), ...placed('C', 'Eb5 E5')])).toBe('C E G D# E')
  expect(names([...struck('D3+A3'), ...placed('C', 'Gb5 D5')])).toBe('D A F# D')
  expect(names([...struck('F3+C4'), ...placed('C', 'G#5 C5')])).toBe('F C A♭ C')
})
