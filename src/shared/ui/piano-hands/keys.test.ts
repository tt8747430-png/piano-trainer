import { describe, expect, it } from 'vitest'
import { isBlackKey, midi, type Midi } from '@/shared/lib/music'
import { KEY, keyUnder, keyX } from './keys'

const EVERY_KEY = Array.from({ length: 88 }, (_, i) => midi(21 + i))
const EYE = { x: keyX(midi(60)), y: 0.9, z: 0.5 } as const

const seen = (x: number, y: number, z: number) =>
  keyUnder(EYE, { x: x - EYE.x, y: y - EYE.y, z: z - EYE.z })

const topOf = (key: Midi) =>
  isBlackKey(key)
    ? seen(keyX(key), KEY.blackHeight, -KEY.length + KEY.blackLength / 2)
    : seen(keyX(key), 0, -0.03)

describe('the key under a finger on the 3D piano', () => {
  it('is each of the 88 keys where its top is seen', () => {
    expect(EVERY_KEY.map(topOf)).toStrictEqual(EVERY_KEY)
  })

  it('is the white key between two black ones', () => {
    expect(seen(keyX(midi(62)), 0, -0.13)).toBe(62)
  })

  it('is the white key on its front edge', () => {
    expect(seen(keyX(midi(60)), -KEY.height / 2, 0)).toBe(60)
  })

  it('is no key behind the keys, in front of them or past either end', () => {
    expect(seen(keyX(midi(60)), 0, -KEY.length - 0.05)).toBeNull()
    expect(seen(keyX(midi(60)), 0, 0.08)).toBeNull()
    expect(seen(keyX(midi(21)) - KEY.width, 0, -0.03)).toBeNull()
    expect(seen(keyX(midi(108)) + KEY.width, 0, -0.03)).toBeNull()
  })

  it('is no key when looking up', () => {
    expect(keyUnder(EYE, { x: 0, y: 1, z: 0 })).toBeNull()
  })
})
