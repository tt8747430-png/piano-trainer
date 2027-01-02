import type { GroupsPort, PlaylistShare, SharedPlaylist } from '@/shared/api/groups'
import { createInTurn, sameValue, type InTurn } from '@/shared/lib'
import { songsKeptFor, type PlaylistNow } from './playlist-share'

interface ShareWrite {
  readonly groupId: string
  readonly playlist: PlaylistShare
  readonly canEdit: boolean
}

interface ShareOutcome {
  readonly sent: boolean
  readonly offline: boolean
  readonly refused: readonly string[]
}

export function sharesBehind(
  shared: readonly SharedPlaylist[],
  playlistNow: (key: string) => PlaylistNow | undefined,
): ShareWrite[] {
  return shared.flatMap((share) => {
    const now = share.mine ? playlistNow(share.playlistKey) : undefined
    if (!now) return []
    const playlist = songsKeptFor(now, share)
    const same =
      playlist.name === share.name &&
      playlist.picture === share.picture &&
      playlist.paint === share.paint &&
      sameValue(playlist.songs, share.songs)
    return same ? [] : [{ groupId: share.groupId, playlist, canEdit: share.canEdit }]
  })
}

const turns = new WeakMap<GroupsPort, InTurn>()

export function sharesInTurn(port: GroupsPort): InTurn {
  const inTurn = turns.get(port) ?? createInTurn()
  turns.set(port, inTurn)
  return inTurn
}

const keyOf = ({ groupId, playlist }: ShareWrite) => `${groupId} ${playlist.playlistKey}`

export function createShareSender(
  share: GroupsPort['share'],
): (writes: readonly ShareWrite[]) => Promise<ShareOutcome> {
  const refused = new Map<string, PlaylistShare>()
  return async (writes) => {
    const wanted = writes.filter((each) => !sameValue(refused.get(keyOf(each)), each.playlist))
    const answers = await Promise.all(
      wanted.map(async (each) => ({
        each,
        result: await share(each.groupId, each.playlist, each.canEdit),
      })),
    )
    const notTaken = answers.flatMap(({ each, result }) =>
      result.ok || result.reason === 'offline' ? [] : [each],
    )
    for (const each of notTaken) refused.set(keyOf(each), each.playlist)
    return {
      sent: answers.some(({ result }) => result.ok),
      offline: answers.some(({ result }) => !result.ok && result.reason === 'offline'),
      refused: [...new Set(notTaken.map(({ playlist }) => playlist.name))],
    }
  }
}
