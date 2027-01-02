import { beforeEach, expect, it, vi } from 'vitest'
import { prepareOpening } from '@piano/ui/music'
import { readyCovers } from './ready-covers'
import { catalogEntries } from './selectors'
import { isPiece } from './types'

vi.mock('@piano/ui/music', async (original) => ({
  ...(await original<typeof import('@piano/ui/music')>()),
  prepareOpening: vi.fn(() => Promise.resolve()),
}))
vi.mock('@/shared/lib', async (original) => ({
  ...(await original<typeof import('@/shared/lib')>()),
  whenQuiet: () => Promise.resolve(),
}))

const made = vi.mocked(prepareOpening)
beforeEach(() => made.mockClear())

it('makes none while a score is in front, and every one once it is gone', async () => {
  await readyCovers(() => false)
  expect(made).not.toHaveBeenCalled()
  await readyCovers(() => true)
  expect(made).toHaveBeenCalledTimes(catalogEntries().filter(isPiece).length)
})

it('makes the covers once when asked twice at the same time', async () => {
  await Promise.all([readyCovers(() => true), readyCovers(() => true)])
  const songs = new Set(made.mock.calls.map(([opening]) => opening))
  expect(made).toHaveBeenCalledTimes(songs.size)
})
