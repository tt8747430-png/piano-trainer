import { describe, expect, it } from 'vitest'
import { composeSources, unchanging, type ItemSource } from './item-sources'

interface Thing {
  readonly id: string
  readonly name: string
}

function changing(items: Thing[]) {
  let held: readonly Thing[] = items
  const listeners = new Set<() => void>()
  const source: ItemSource<Thing, { readonly rename: (id: string) => void }> = {
    items: () => held,
    subscribe: (listener) => {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    editing: { rename: () => undefined },
  }
  const set = (next: Thing[]) => {
    held = next
    listeners.forEach((listener) => listener())
  }
  return { source, set }
}

describe('composeSources', () => {
  const held: readonly Thing[] = [{ id: 'a', name: 'A' }]
  const fixed: ItemSource<Thing, { readonly rename: (id: string) => void }> = {
    items: () => held,
    subscribe: unchanging,
  }

  it('reads every source as one list, first source first', () => {
    const { source } = changing([{ id: 'b', name: 'B' }])
    const all = composeSources([fixed, source])
    expect(all.items().map((each) => each.id)).toEqual(['a', 'b'])
    expect(all.item('b')?.name).toBe('B')
  })

  it('tells what an item allows by the source that holds it', () => {
    const { source } = changing([{ id: 'b', name: 'B' }])
    const all = composeSources([fixed, source])
    expect(all.editing('a')).toBeUndefined()
    expect(all.editing('b')).toBe(source.editing)
  })

  it('keeps the same list until a source changes, then tells its listeners', () => {
    const { source, set } = changing([{ id: 'b', name: 'B' }])
    const all = composeSources([fixed, source])
    const before = all.items()
    expect(all.items()).toBe(before)
    let told = 0
    const stop = all.subscribe(() => (told += 1))
    set([{ id: 'c', name: 'C' }])
    expect(told).toBe(1)
    expect(all.items()).not.toBe(before)
    expect(all.item('b')).toBeUndefined()
    stop()
  })
})

describe('a repository asked for an id its place holds', () => {
  const catalog: ItemSource<Thing, never> = {
    items: () => [{ id: 'scales', name: 'Scales' }],
    subscribe: unchanging,
  }
  const personal: ItemSource<Thing, never> = {
    items: () => [{ id: 'lesson-1', name: 'Mine' }],
    subscribe: unchanging,
    holds: (id) => /^lesson-\d+$/.test(id),
  }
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
