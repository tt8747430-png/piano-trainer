import { expect, it, vi } from 'vitest'
import { readyCovers } from './ready-covers'
import { catalogEntries } from './selectors'
import { isPiece } from './types'

const songs = catalogEntries().filter(isPiece).length
const making = () => ({
  quiet: () => Promise.resolve(),
  prepare: vi.fn(() => Promise.resolve()),
})

it('makes none while a score is in front, and every one once it is gone', async () => {
  const made = making()
  await readyCovers(() => false, made)
  expect(made.prepare).not.toHaveBeenCalled()
  await readyCovers(() => true, made)
  expect(made.prepare).toHaveBeenCalledTimes(songs)
})

it('makes the covers once when asked twice at the same time', async () => {
  const made = making()
  await Promise.all([readyCovers(() => true, made), readyCovers(() => true, made)])
  expect(made.prepare).toHaveBeenCalledTimes(songs)
})
