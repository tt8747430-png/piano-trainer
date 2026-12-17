import { describe, expect, it } from 'vitest'
import { tsRows } from './ts-rows'

describe('tsRows', () => {
  it('gives each row its own kind and id, so no two meet in the database', () => {
    const keys = tsRows().map(({ kind, id }) => `${kind} ${id}`)
    expect(keys.filter((key, at) => keys.indexOf(key) !== at)).toStrictEqual([])
  })
})
