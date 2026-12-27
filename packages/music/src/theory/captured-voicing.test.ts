import { describe, expect, it } from 'vitest'
import {
  drillShapes,
  likelyRoot,
  nameSymbol,
  sameShape,
  shapeName,
  shapeNotes,
  transposeShape,
  type Shape,
} from './captured-voicing'
import { printedNote } from './chord-symbol'
import { midi, pitchClass } from './pitch'

const shape = (keys: readonly number[], root: number): Shape => ({
  keys: keys.map((key) => midi(key)),
  root: pitchClass(root),
})

const DROP_2 = shape([55, 60, 64, 71], 0)

describe('naming a captured shape', () => {
  it('names a drop 2 major 7th from its chord and its voicing', () => {
    expect(shapeName(DROP_2)).toEqual({ suffix: 'maj7', kind: 'drop2' })
  })

  it('names a shape without its root as rootless, on the root chosen', () => {
    expect(shapeName(shape([63, 67, 70, 74], 0))).toEqual({ suffix: 'm9', kind: 'rootless' })
  })

  it('names the same keys by the root the learner picks', () => {
    expect(shapeName(shape([57, 60, 64, 67], 9))?.suffix).toBe('m7')
    expect(shapeName(shape([57, 60, 64, 67], 0))?.suffix).toBe('6')
  })

  it('takes the root of the chord the keys make, else the lowest key', () => {
    expect(likelyRoot(DROP_2.keys)).toBe(0)
    expect(likelyRoot([midi(60), midi(65)])).toBe(0)
  })

  it('writes a major symbol with a capital and leaves a minor one as it is', () => {
    expect(nameSymbol('maj7')).toBe('Maj7')
    expect(nameSymbol('m9')).toBe('m9')
    expect(nameSymbol('7')).toBe('7')
  })

  it('spells each note as the chord spells it, with its role', () => {
    expect(
      shapeNotes(shape([63, 67, 70, 74], 0)).map((each) => [printedNote(each.note), each.role]),
    ).toEqual([
      ['E♭', '3rd'],
      ['G', '5th'],
      ['B♭', '7th'],
      ['D', '9th'],
    ])
  })

  it('gives every note its role when the shape is no chord', () => {
    expect(
      shapeNotes(shape([49, 56, 61, 63], 1)).map((each) => [printedNote(each.note), each.role]),
    ).toEqual([
      ['D♭', 'root'],
      ['A♭', '5th'],
      ['D♭', 'root'],
      ['E♭', '9th'],
    ])
    expect(shapeNotes(shape([49, 56, 61], 1)).map((each) => each.role)).toEqual([
      'root',
      '5th',
      'root',
    ])
  })
})

describe('transposing a shape through the 12 keys', () => {
  it('moves every key and the root together', () => {
    expect(transposeShape(DROP_2, -2)).toEqual(shape([53, 58, 62, 69], 10))
  })

  it('walks the circle of fifths: C F B♭ E♭ … G, each key once', () => {
    const roots = drillShapes(DROP_2, 'fifths').map((each) => each.root)
    expect(roots).toEqual([0, 5, 10, 3, 8, 1, 6, 11, 4, 9, 2, 7])
  })

  it('walks chromatically up from the shape’s own key', () => {
    const roots = drillShapes(shape([52, 57, 62, 67, 71], 4), 'chromatic').map((each) => each.root)
    expect(roots).toEqual([4, 5, 6, 7, 8, 9, 10, 11, 0, 1, 2, 3])
  })

  it('keeps the shape under the hands, never more than a tritone from where it was played', () => {
    for (const way of ['fifths', 'chromatic'] as const) {
      for (const each of drillShapes(DROP_2, way)) {
        const moved = (each.keys[0] ?? 0) - 55
        expect(Math.abs(moved)).toBeLessThanOrEqual(6)
        expect(each.keys.map((key) => key - moved)).toEqual(DROP_2.keys)
      }
    }
  })
})

describe('the same shape', () => {
  it('is the same intervals from the same root, in any key', () => {
    expect(sameShape(DROP_2, transposeShape(DROP_2, 5))).toBe(true)
    expect(sameShape(DROP_2, shape([71, 64, 60, 55], 0))).toBe(true)
  })

  it('is another shape when a key moves or the root is another note', () => {
    expect(sameShape(DROP_2, shape([55, 60, 64, 72], 0))).toBe(false)
    expect(sameShape(DROP_2, shape([55, 60, 64, 71], 7))).toBe(false)
  })
})
