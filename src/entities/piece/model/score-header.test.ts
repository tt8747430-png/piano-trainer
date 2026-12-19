import * as v from 'valibot'
import { describe, expect, it } from 'vitest'
import { HEADER_FIELDS, scoreHeaderSchema } from './score-header'

describe('the header schema', () => {
  it('accepts every header field a song can hold, the opus number included', () => {
    const header = Object.fromEntries(HEADER_FIELDS.map((field) => [field, `a ${field}`]))
    expect(v.safeParse(scoreHeaderSchema, header).success).toBe(true)
  })
})
