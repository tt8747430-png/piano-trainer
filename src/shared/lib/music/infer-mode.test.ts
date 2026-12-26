import { describe, expect, it } from 'vitest'
import { inferMinor, minorByTitle } from './infer-mode'

const notes = (...midis: readonly number[]) => midis.map((midi, i) => ({ midi, startTick: i }))

describe('major or minor, from a signature that does not say', () => {
  it('hears D flat major in Clair de lune, which opens on F and ends on D flat', () => {
    const music = notes(65, 69, 58, 37)
    expect(inferMinor(-5, music, { firstBarEnd: 1, lastBarStart: 3 })).toBe(false)
  })

  it('hears A minor from its bass and its raised seventh', () => {
    const music = notes(45, 56, 52, 45)
    expect(inferMinor(0, music, { firstBarEnd: 1, lastBarStart: 3 })).toBe(true)
  })
})

describe('a file that says major under a title in the relative minor', () => {
  const endsOnCSharp = { notes: notes(56, 64, 49), lastBarStart: 2 }
  const endsOnE = { notes: notes(56, 64, 40), lastBarStart: 2 }

  it.each([
    'Fantaisie-Impromptu in C♯ Minor',
    'Prelude in C-sharp minor',
    'Prélude cis-Moll',
    'Прелюдия до-диез минор',
  ])('believes the title %s when the bass ends on its tonic', (title) => {
    expect(minorByTitle(4, title, endsOnCSharp)).toBe(true)
  })

  it('keeps an E major movement of a sonata in C sharp minor', () => {
    expect(minorByTitle(4, 'Sonata in C♯ minor', endsOnE)).toBe(false)
  })

  it('keeps major when the title names another minor, or none', () => {
    expect(minorByTitle(4, 'Prelude in E minor', endsOnCSharp)).toBe(false)
    expect(minorByTitle(4, 'Prelude', endsOnCSharp)).toBe(false)
  })

  it('reads the German B as B flat', () => {
    const endsOnBFlat = { notes: notes(58), lastBarStart: 0 }
    expect(minorByTitle(-5, 'Sonate b-Moll', endsOnBFlat)).toBe(true)
    expect(minorByTitle(-5, 'Sonata in B minor', endsOnBFlat)).toBe(false)
  })
})
