import { expect, it, vi } from 'vitest'
import type { GroupsPort, PlaylistShare, SharedPlaylist } from '@/shared/api/groups'
import { createShareSender, sharesBehind } from './share-writes'

const now: PlaylistShare = {
  playlistKey: 'songs',
  name: 'Songs',
  picture: 'piano',
  paint: 'sky',
  songs: [],
}
const shared: SharedPlaylist = {
  ...now,
  id: 'shared',
  groupId: 'class',
  ownerName: 'Clara',
  mine: true,
  canEdit: false,
  name: 'Old name',
  updatedAt: '',
}

it('finds the shares of mine whose playlist has changed since', () => {
  const current = { ...shared, name: now.name, groupId: 'choir' }
  const theirs = { ...shared, mine: false }
  const gone = { ...shared, playlistKey: 'gone' }
  const lists = (key: string) => (key === now.playlistKey ? { ...now, complete: true } : undefined)
  expect(sharesBehind([shared, current, theirs, gone], lists)).toEqual([
    { groupId: 'class', playlist: now, canEdit: false },
  ])
})

it('sends a refused share again only once the playlist changes', async () => {
  const share = vi.fn<GroupsPort['share']>(() => Promise.resolve({ ok: false, reason: 'refused' }))
  const send = createShareSender(share)
  const write = { groupId: 'class', playlist: now, canEdit: false }
  expect(await send([write])).toEqual({ sent: false, offline: false, refused: ['Songs'] })
  expect(await send([write])).toEqual({ sent: false, offline: false, refused: [] })
  expect(share).toHaveBeenCalledTimes(1)
  await send([{ ...write, playlist: { ...now, name: 'Hymns' } }])
  expect(share).toHaveBeenCalledTimes(2)
})

it('keeps a share that could not go out offline for the next time', async () => {
  const answers = [
    { ok: false, reason: 'offline' } as const,
    { ok: true, value: undefined } as const,
  ]
  const send = createShareSender(() =>
    Promise.resolve(answers.shift() ?? { ok: true, value: undefined }),
  )
  const write = { groupId: 'class', playlist: now, canEdit: false }
  expect(await send([write])).toEqual({ sent: false, offline: true, refused: [] })
  expect(await send([write])).toEqual({ sent: true, offline: false, refused: [] })
})
