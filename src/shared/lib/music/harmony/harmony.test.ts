import { describe, expect, it } from 'vitest'
import { parseKey, type Key } from '../key'
import { noteName } from '../note'
import { numeralText } from '../numerals'
import { borrowedChords } from './borrowed'
import { diatonicChords, type MinorKeyRule } from './diatonic'
import type { ChordSize } from '../scale-chord'

const keyOf = (text: string): Key => {
  const key = parseKey(text)
  if (!key) throw new Error(`no key ${text}`)
  return key
}

const line = (text: string, size: ChordSize, rule?: MinorKeyRule) =>
  diatonicChords(keyOf(text), size, rule)
    .map((chord) => `${numeralText(chord.numeral)}=${noteName(chord.root)}${chord.quality}`)
    .join(' ')

describe('the chords of a key, stacked in thirds on its scale', () => {
  it('names the triads and sevenths of a major key', () => {
    expect(line('C', 'triads')).toBe('I=Cmaj ii=Dmin iii=Emin IV=Fmaj V=Gmaj vi=Amin vii°=Bdim')
    expect(line('C', 'sevenths')).toBe(
      'Imaj7=Cmaj7 ii7=Dm7 iii7=Em7 IVmaj7=Fmaj7 V7=Gd7 vi7=Am7 viiø7=Bhd',
    )
  })

  it('spells each root on its own letter, double sharps included', () => {
    expect(line('F#', 'triads')).toBe(
      'I=F#maj ii=G#min iii=A#min IV=Bmaj V=C#maj vi=D#min vii°=E#dim',
    )
    expect(line('Eb', 'sevenths')).toBe(
      'Imaj7=E♭maj7 ii7=Fm7 iii7=Gm7 IVmaj7=A♭maj7 V7=B♭d7 vi7=Cm7 viiø7=Dhd',
    )
    expect(line('G#m', 'triads', 'natural-and-raised')).toContain('vii°=F𝄪dim')
  })

  it('takes a minor key from natural minor, with the dominant raised', () => {
    expect(line('Bbm', 'triads')).toBe(
      'i=B♭min ii°=Cdim III=D♭maj iv=E♭min V=Fmaj VI=G♭maj VII=A♭maj',
    )
    expect(line('Bbm', 'sevenths')).toBe(
      'i7=B♭m7 iiø7=Chd IIImaj7=D♭maj7 iv7=E♭m7 V7=Fd7 VImaj7=G♭maj7 VII7=A♭d7',
    )
  })

  it('sets the raised dominant and leading note beside the natural ones when asked', () => {
    expect(line('Am', 'triads', 'natural-and-raised')).toBe(
      'i=Amin ii°=Bdim III=Cmaj iv=Dmin V=Emaj v=Emin VI=Fmaj vii°=G#dim VII=Gmaj',
    )
  })

  it('stacks a church mode on its own scale', () => {
    expect(line('D dorian', 'triads')).toBe(
      'i=Dmin ii=Emin III=Fmaj IV=Gmaj v=Amin vi°=Bdim VII=Cmaj',
    )
  })
})

describe('chords borrowed from the parallel key', () => {
  const borrowed = (text: string, size: ChordSize) =>
    borrowedChords(keyOf(text), size)
      .map((chord) => `${numeralText(chord.numeral)}=${noteName(chord.root)}${chord.quality}`)
      .join(' ')

  it('lends a major key every chord of its parallel natural minor', () => {
    expect(borrowed('C', 'triads')).toBe(
      'i=Cmin ii°=Ddim ♭III=E♭maj iv=Fmin v=Gmin ♭VI=A♭maj ♭VII=B♭maj',
    )
    expect(borrowed('Eb', 'sevenths')).toBe(
      'i7=E♭m7 iiø7=Fhd ♭IIImaj7=G♭maj7 iv7=A♭m7 v7=B♭m7 ♭VImaj7=C♭maj7 ♭VII7=D♭d7',
    )
  })

  it('lends a minor key the major chords it lacks, its own V left out', () => {
    expect(borrowed('Bbm', 'triads')).toBe('I=B♭maj ii=Cmin ♯iii=Dmin IV=E♭maj ♯vi=Gmin vii°=Adim')
  })
})
