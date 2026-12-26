import { describe, expect, it } from 'vitest'
import { isWrittenKey, signatureKey } from './key'
import { note } from './note'
import { SCALE_KINDS, scaleKey, writtenScaleRoot } from './scale'

const EVERY_MAJOR = Array.from({ length: 15 }, (_, i) => signatureKey(i - 7, false).tonic)

describe('the root a scale is written on', () => {
  it('stays as chosen where a signature writes it', () => {
    expect(writtenScaleRoot(note('G', -1), 'major')).toEqual(note('G', -1))
    expect(writtenScaleRoot(note('A', -1), 'natural')).toEqual(note('A', -1))
  })

  it('takes its usual name where none does', () => {
    expect(writtenScaleRoot(note('G', -1), 'locrian')).toEqual(note('F', 1))
    expect(writtenScaleRoot(note('D', -1), 'phrygian')).toEqual(note('C', 1))
  })

  it.each(SCALE_KINDS)('always has a signature: %s', (kind) => {
    for (const root of EVERY_MAJOR)
      expect(isWrittenKey(scaleKey(writtenScaleRoot(root, kind), kind))).toBe(true)
  })
})
