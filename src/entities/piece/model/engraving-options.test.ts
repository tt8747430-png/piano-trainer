import { describe, expect, it } from 'vitest'
import * as v from 'valibot'
import { NOTATION_STYLE } from '@/shared/lib/notation'
import { notationRulesSchema, notationStyleOf, savedNotation } from './piece-layout'

describe('engraving options, as Dorico’s Engraving Options', () => {
  it('keeps a song’s stem, tie and slur thickness and its flat beams and slurs', () => {
    const rules = savedNotation({
      stemThickness: 0.16,
      tieThickness: 0.3,
      slurThickness: 0.25,
      beamSlant: 'flat',
      slurCurvature: 'flat',
    })
    expect(notationStyleOf(rules, undefined)).toMatchObject({
      stemThickness: 0.16,
      tieThickness: 0.3,
      slurThickness: 0.25,
      beamSlant: 'flat',
      slurCurvature: 'flat',
    })
    expect(v.is(notationRulesSchema, rules)).toBe(true)
  })

  it('keeps nothing for the standard values and brings a thickness into range', () => {
    expect(savedNotation({ stemThickness: 0.12, beamSlant: 'slanted' })).toBeUndefined()
    expect(savedNotation({ stemThickness: 9, slurCurvature: 'wavy' })).toEqual({
      stemThickness: 0.24,
    })
    expect(notationStyleOf(undefined, undefined).tieThickness).toBe(NOTATION_STYLE.tieThickness)
  })

  it('keeps notes, rests and marks: grace size, ledger lines, multi-bar rests, dynamics', () => {
    const rules = savedNotation({
      graceScale: 60,
      ledgerThickness: 0.2,
      multiRestStyle: 'symbols',
      dynamicsDistance: 2,
      hairpinOpening: 2,
      articulationDistance: 5,
    })
    expect(rules).toEqual({
      graceScale: 60,
      ledgerThickness: 0.2,
      multiRestStyle: 'symbols',
      dynamicsDistance: 2,
      hairpinOpening: 2,
      articulationDistance: 2,
    })
    expect(v.is(notationRulesSchema, rules)).toBe(true)
  })

  it('keeps chord symbol, lyric and fingering spacing', () => {
    const rules = savedNotation({ chordDistance: 2, verseGap: 150, wordGap: 1, fingeringSize: 60 })
    expect(notationStyleOf(rules, undefined)).toMatchObject({
      chordDistance: 2,
      verseGap: 150,
      wordGap: 1,
      fingeringSize: 60,
      lyricsDistance: NOTATION_STYLE.lyricsDistance,
    })
    expect(v.is(notationRulesSchema, rules)).toBe(true)
  })

  it('keeps duration spacing, staff line and bracket thickness', () => {
    const rules = savedNotation({
      durationSpacing: 70,
      staffLineThickness: 0.1,
      bracketThickness: 0.75,
    })
    expect(rules).toEqual({ durationSpacing: 70, staffLineThickness: 0.1, bracketThickness: 0.75 })
    expect(v.is(notationRulesSchema, rules)).toBe(true)
  })
})
