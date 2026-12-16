import { describe, expect, it } from 'vitest'
import type { Parsed } from '@/shared/lib/schema'
import { bundledContentOf } from './bundled'

const counted = (body: unknown): Parsed<number> =>
  typeof body === 'number'
    ? { ok: true, value: body * 2 }
    : { ok: false, field: 'count', problem: 'Expected a number' }

const bundled = bundledContentOf([
  { kind: 'piece', id: 'one', version: 'a1', body: 1 },
  { kind: 'piece', id: 'two', version: 'b2', body: 'two' },
  { kind: 'lesson', id: 'three', version: 'c3', body: 3 },
])

describe('bundledContentOf', () => {
  it('reads a snapshot row through its parser', () => {
    expect(bundled.read('piece', 'one', counted)).toBe(2)
  })

  it('lists the ids of each kind and gives each row its version', () => {
    expect(bundled.ids('piece')).toStrictEqual(['one', 'two'])
    expect(bundled.ids('course')).toStrictEqual([])
    expect(bundled.version('lesson', 'three')).toBe('c3')
    expect(bundled.version('lesson', 'one')).toBeUndefined()
  })

  it('reads nothing for a row the snapshot does not hold', () => {
    expect(bundled.read('course', 'one', counted)).toBeUndefined()
  })

  it('refuses a row its parser refuses, naming the row and the field', () => {
    expect(() => bundled.read('piece', 'two', counted)).toThrow(
      'The bundled piece two is refused at count: Expected a number',
    )
  })
})
