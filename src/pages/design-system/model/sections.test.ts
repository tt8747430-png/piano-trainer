import { describe, expect, it } from 'vitest'
import { sectionsOf } from './sections'

describe('the sections of a component page', () => {
  it('lists related components only where the group holds another one', () => {
    expect(sectionsOf('Dialog')).toContain('related')
    expect(sectionsOf('FilterRow')).not.toContain('related')
  })
})
