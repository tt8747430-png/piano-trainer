import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { keptPictures } from './kept-pictures'

const clear = async () => {
  for (const name of await caches.keys()) await caches.delete(name)
}
beforeEach(clear)
afterEach(clear)

const opened = async (
  storage: CacheStorage | undefined,
  drawnBy: string,
  limit?: Parameters<typeof keptPictures>[2],
) => {
  const pictures = keptPictures(storage, drawnBy, limit)
  await pictures.open()
  return pictures
}

it('gives a picture back after the page is opened again', async () => {
  const first = await opened(caches, 'first.js')
  expect(first.empty()).toBe(true)
  await first.write('two notes', '<svg>\n</svg>')
  const again = await opened(caches, 'first.js')
  expect(again.empty()).toBe(false)
  expect(again.read('two notes')).toBe('<svg>\n</svg>')
  expect(again.read('three notes')).toBeUndefined()
})

it('forgets the pictures an older version of the app drew', async () => {
  await (await opened(caches, 'first.js')).write('two notes', '<svg/>')
  expect((await opened(caches, 'second.js')).read('two notes')).toBeUndefined()
  expect(await caches.keys()).toHaveLength(1)
})

it('keeps a picture for the visit where the browser has no store', async () => {
  const none = await opened(undefined, 'first.js')
  await none.write('two notes', '<svg/>')
  expect(none.read('two notes')).toBe('<svg/>')
})

it('keeps only so many pictures and drops the ones not read for the longest', async () => {
  const onDropped = vi.fn()
  const limit = { most: 2, onDropped }
  const first = await opened(caches, 'first.js', limit)
  await first.write('one', '<svg/>')
  await first.write('two', '<svg/>')
  first.read('one')
  await first.write('three', '<svg/>')
  expect(onDropped.mock.calls).toEqual([['two']])
  const again = await opened(caches, 'first.js', limit)
  expect(['one', 'two', 'three'].filter((facts) => again.read(facts) !== undefined)).toEqual([
    'one',
    'three',
  ])
})
