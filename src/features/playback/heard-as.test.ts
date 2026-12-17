import { describe, expect, it } from 'vitest'
import { midi } from '@/shared/lib/music'
import { heardAs } from './heard-as'

describe('heardAs', () => {
  it('takes a key heard an octave from an awaited one as that key', () => {
    expect(heardAs(midi(48), [midi(36), midi(64)])).toBe(36)
    expect(heardAs(midi(76), [midi(36), midi(64)])).toBe(64)
  })

  it('keeps a key that is awaited, or not an octave from one', () => {
    expect(heardAs(midi(64), [midi(52), midi(64)])).toBe(64)
    expect(heardAs(midi(65), [midi(64)])).toBe(65)
    expect(heardAs(midi(88), [midi(64)])).toBe(88)
  })
})
