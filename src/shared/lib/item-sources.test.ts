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
