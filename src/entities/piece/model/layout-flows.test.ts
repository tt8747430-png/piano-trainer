import * as v from 'valibot'
import { describe, expect, it } from 'vitest'
import { layoutFormatSchema, savedLayout } from './piece-layout'

describe('a layout’s movements', () => {
  it('keeps the movements it shows, its break between them and its headings', () => {
    expect(
      savedLayout({ flows: ['f2', 'f2', 'F 3', 'f1'], flowBreak: 'none', flowHeading: false }),
    ).toEqual({ flows: ['f2', 'f1'], flowBreak: 'none', flowHeading: false })
    expect(savedLayout({ flows: [], flowBreak: 'section' })).toBeUndefined()
  })

  it('takes them in the content schema, refusing a break it does not know', () => {
    const format = { flows: ['f1'], flowBreak: 'page', flowHeading: true }
    expect(v.safeParse(layoutFormatSchema, format).success).toBe(true)
    expect(v.safeParse(layoutFormatSchema, { flowBreak: 'section' }).success).toBe(false)
  })
})
