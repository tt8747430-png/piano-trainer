import { expect, it } from 'vitest'
import { freshNumber } from './fresh-number'
import { mergeDocuments } from './sync/merge'

const NEVER_SYNCED = { id: 'state', data: {}, updatedAt: '', deleted: false }

it('lets what two devices made apart both survive the merge', () => {
  const documentFrom = (title: string) => ({
    id: 'state',
    data: { songs: [{ id: `song-${freshNumber()}`, title }] },
    updatedAt: '2026-12-29T10:00:00.000Z',
    deleted: false,
  })
  const { data } = mergeDocuments(documentFrom('Phone'), documentFrom('Laptop'), NEVER_SYNCED)
  expect(data.songs).toMatchObject([{ title: 'Phone' }, { title: 'Laptop' }])
})

it('stays above the old counters and within the nine digits a shared sheet’s key has room for', () => {
  const drawn = Array.from({ length: 500 }, freshNumber)
  expect(Math.min(...drawn)).toBeGreaterThanOrEqual(1_000_000)
  expect(Math.max(...drawn) + 100_000_000).toBeLessThan(1_000_000_000)
})
