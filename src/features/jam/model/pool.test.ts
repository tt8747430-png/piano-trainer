import { describe, expect, it } from 'vitest'
import { C_MAJOR, note, printedNote, type Key } from '@/shared/lib/music'
import { drawJamChord, jamPool, jamPrompts, type JamChord } from './pool'

const A_MINOR: Key = { tonic: note('A'), minor: true }

const named = (chords: readonly JamChord[]) =>
  chords.map((chord) => `${chord.degree + 1}:${printedNote(chord.root)}${chord.quality}`)

describe('jamPool', () => {
  it('gives the seven triads of a major key', () => {
    expect(named(jamPool(C_MAJOR, ['triads']))).toEqual([
      '1:Cmaj',
      '2:Dmin',
      '3:Emin',
      '4:Fmaj',
      '5:Gmaj',
      '6:Amin',
      '7:Bdim',
    ])
  })

  it('gives the seven 7th chords of a natural minor key', () => {
    expect(named(jamPool(A_MINOR, ['sevenths']))).toEqual([
      '1:Am7',
      '2:Bhd',
      '3:Cmaj7',
      '4:Dm7',
      '5:Em7',
      '6:Fmaj7',
      '7:Gd7',
    ])
  })

  it('takes a 9th chord only where the key holds a major 9th', () => {
    expect(named(jamPool(C_MAJOR, ['ninths']))).toEqual([
      '1:Cmaj9',
      '2:Dm9',
      '4:Fmaj9',
      '5:Gn9',
      '6:Am9',
    ])
  })

  it('suspends a degree only with the key’s own perfect 4th or major 2nd over a perfect 5th', () => {
    expect(named(jamPool(C_MAJOR, ['sus']))).toEqual([
      '1:Csus2',
      '1:Csus4',
      '2:Dsus2',
      '2:Dsus4',
      '3:Esus4',
      '4:Fsus2',
      '5:Gsus2',
      '5:Gsus4',
      '6:Asus2',
      '6:Asus4',
    ])
  })

  it('joins the families in their own order, whatever order they are chosen in', () => {
    const pool = jamPool(C_MAJOR, ['sevenths', 'triads'])
    expect(pool).toHaveLength(14)
    expect(named(pool).slice(6, 8)).toEqual(['7:Bdim', '1:Cmaj7'])
  })
})

describe('drawJamChord', () => {
  const pool = jamPool(C_MAJOR, ['triads'])

  it('never draws the degree drawn last', () => {
    for (let at = 0; at < 1; at += 0.05) expect(drawJamChord(pool, 0, () => at)?.degree).not.toBe(0)
  })

  it('draws the degree again only when the pool holds nothing else', () => {
    const tonic = pool.filter((chord) => chord.degree === 0)
    expect(drawJamChord(tonic, 0, () => 0.5)?.degree).toBe(0)
  })

  it('makes a run with no degree twice in a row', () => {
    let seed = 7
    const random = () => {
      seed = (seed * 16807) % 2147483647
      return seed / 2147483647
    }
    const prompts = jamPrompts(jamPool(C_MAJOR, ['triads', 'sevenths']), 32, random)
    expect(prompts).toHaveLength(32)
    prompts.slice(1).forEach((chord, at) => expect(chord.degree).not.toBe(prompts[at]?.degree))
  })
})
