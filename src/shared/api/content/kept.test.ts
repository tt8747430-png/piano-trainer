import { afterEach, describe, expect, it } from 'vitest'
import type { Parsed } from '@/shared/lib/schema'
import { keepContent, keptContent, type ContentRefusal } from './kept'

const counted = (body: unknown): Parsed<number> =>
  typeof body === 'number'
    ? { ok: true, value: body }
    : { ok: false, field: 'count', problem: 'Expected a number' }

describe('keptContent', () => {
  afterEach(() => keepContent([]))

  it('reads a kept row through its parser', () => {
    keepContent([{ kind: 'piece', id: 'one', version: 'a', body: 1 }])
    expect(keptContent().read('piece', 'one', counted)).toBe(1)
  })

  it('reads nothing, and reports nothing, for a row it does not keep', () => {
    const refused: ContentRefusal[] = []
    keepContent([], (refusal) => refused.push(refusal))
    expect(keptContent().read('piece', 'one', counted)).toBeUndefined()
    expect(refused).toStrictEqual([])
  })

  it('shows no refused row and reports it once', () => {
    const refused: ContentRefusal[] = []
    keepContent([{ kind: 'lesson', id: 'bad', version: 'a', body: 'x' }], (refusal) =>
      refused.push(refusal),
    )
    expect(keptContent().read('lesson', 'bad', counted)).toBeUndefined()
    expect(keptContent().read('lesson', 'bad', counted)).toBeUndefined()
    expect(refused).toStrictEqual([
      { kind: 'lesson', id: 'bad', field: 'count', problem: 'Expected a number' },
    ])
  })
})
