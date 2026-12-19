import { describe, expect, it } from 'vitest'
import { favouritesIn, withFavourites } from './favourites'

const kept = (start: readonly string[], most?: number) => {
  let list = start
  const favourites = favouritesIn(
    () => list,
    (next) => {
      list = next
    },
    most,
  )
  return { favourites, list: () => list }
}

describe('withFavourites', () => {
  it('puts the newest first, once', () => {
    expect(withFavourites(['a', 'b'], ['b', 'c', 'c'], true)).toEqual(['b', 'c', 'a'])
  })

  it('takes ids out', () => {
    expect(withFavourites(['a', 'b', 'c'], ['a', 'c'], false)).toEqual(['b'])
  })

  it('keeps no more than the most', () => {
    expect(withFavourites(['a', 'b'], ['c'], true, 2)).toEqual(['c', 'a'])
  })
})

describe('favouritesIn', () => {
  it('toggles an id and answers its new state', () => {
    const { favourites, list } = kept(['a'])
    expect(favourites.toggle('b')).toBe(true)
    expect(list()).toEqual(['b', 'a'])
    expect(favourites.toggle('a')).toBe(false)
    expect(list()).toEqual(['b'])
    expect(favourites.has('b')).toBe(true)
  })

  it('answers only the ids whose state changed, so Undo puts back just those', () => {
    const { favourites, list } = kept(['a'])
    const changed = favourites.set(['a', 'b'], true)
    expect(changed).toEqual(['b'])
    favourites.set(changed, false)
    expect(list()).toEqual(['a'])
  })

  it('reads the store afresh each time', () => {
    const { favourites, list } = kept([])
    favourites.toggle('a')
    favourites.toggle('b')
    expect(list()).toEqual(['b', 'a'])
  })
})
