import { describe, expect, it } from 'vitest'
import { composeSources, unchanging, type ItemSource } from './item-sources'

interface Thing {
  readonly id: string
}

const catalog: ItemSource<Thing, never> = {
  items: () => [{ id: 'scales' }],
  subscribe: unchanging,
}
const personal: ItemSource<Thing, never> = {
  items: () => [{ id: 'lesson-1' }],
  subscribe: unchanging,
  holds: (id) => /^lesson-\d+$/.test(id),
}

describe('a repository over several places', () => {
  const things = composeSources([catalog, personal])

  it('calls an id missing when the place that holds such ids has no item for it', () => {
    expect(things.missing('lesson-2')).toBe(true)
  })

  it('does not call an id missing when its item is there', () => {
    expect(things.missing('lesson-1')).toBe(false)
    expect(things.missing('scales')).toBe(false)
  })

  it('does not call an id missing when no place holds ids of its shape', () => {
    expect(things.missing('a-new-catalog-course')).toBe(false)
  })
})
