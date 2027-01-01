import { describe, expect, it } from 'vitest'
import { note, writtenName } from './note'
import { spellChord } from './chord'
import { placeChord, placeMinorKeyChords, placeScaleChords } from './place'
import { keyNamed } from './testing'

const line = (placed: readonly { readonly numeral: string; readonly symbol: string }[]) =>
  placed.map((each) => `${each.numeral}=${each.symbol}`).join(' ')

describe('the chords of a minor key', () => {
  it.each([
    ['Am', 3, 'i=Am ii°=B° III=C iv=Dm V=E v=Em VI=F vii°=G#° VII=G'],
    ['Ebm', 3, 'i=E♭m ii°=F° III=G♭ iv=A♭m V=B♭ v=B♭m VI=C♭ vii°=D° VII=D♭'],
    [
      'F#m',
      4,
      'i⁷=F#m7 iiø⁷=G#m7♭5 III⁷=Amaj7 iv⁷=Bm7 V⁷=C#7 v⁷=C#m7 VI⁷=Dmaj7 vii°⁷=E#°7 VII⁷=E7',
    ],
  ] as const)(
    'show V and vii° on the raised 7th beside v and VII: %s with %i notes',
    (key, notes, chords) => {
      expect(line(placeMinorKeyChords(keyNamed(key).tonic, notes, 0))).toBe(chords)
    },
  )
})

describe('the chords of a scale at an inversion', () => {
  it.each([
    [3, 0, 'I=C', 'C4 E4 G4'],
    [3, 1, 'I⁶=C/E', 'E4 G4 C5'],
    [3, 2, 'I⁶₄=C/G', 'G4 C5 E5'],
    [4, 0, 'I⁷=Cmaj7', 'C4 E4 G4 B4'],
    [4, 1, 'I⁶₅=Cmaj7/E', 'E4 G4 B4 C5'],
    [4, 3, 'I⁴₂=Cmaj7/B', 'B4 C5 E5 G5'],
  ] as const)('of %i notes, inversion %i: %s', (notes, inversion, name, keys) => {
    const [first] = placeScaleChords(note('C'), 'major', notes, inversion)
    expect(first && line([first])).toBe(name)
    expect(first?.tones.map((each) => writtenName(each.midi, each.tone.note)).join(' ')).toBe(keys)
  })
})

describe('a chord in one hand', () => {
  it.each([
    ['add9', 2, 'G4 C5 D5 E5'],
    ['add9', 3, 'D4 E4 G4 C5'],
    ['add11', 3, 'F4 G4 C5 E5'],
    ['n9', 3, 'B♭4 C5 D5 E5 G5'],
  ] as const)('of C%s, inversion %i, has its own bass: %s', (quality, inversion, keys) => {
    const { rh } = placeChord(spellChord(note('C'), quality), { inversion, bothHands: false })
    expect(rh.map((each) => writtenName(each.midi, each.tone.note)).join(' ')).toBe(keys)
  })
})
