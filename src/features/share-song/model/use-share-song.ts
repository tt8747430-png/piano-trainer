import { useState } from 'react'
import { shareLink } from '@/shared/lib'
import type { SharedSong } from '@/entities/piece'
import { pieceLink, type PlayedAs } from './piece-link'
import { SHARED_SONG_PATH, songLinkData } from './song-link'

export type ShareSaid = 'copied' | 'linked' | 'failed' | 'tooLong' | null

export type SongToShare =
  | { readonly kind: 'own'; readonly song: SharedSong }
  | {
      readonly kind: 'piece'
      readonly id: string
      readonly title: string
      readonly played: PlayedAs
    }

async function linkOf(what: SongToShare): Promise<string | null> {
  if (what.kind === 'piece') return pieceLink(what.id, what.played)
  const data = await songLinkData(what.song)
  return data === null ? null : `${SHARED_SONG_PATH}?${new URLSearchParams({ song: data })}`
}

export function useShareSong(): { share: (what: SongToShare) => void; said: ShareSaid } {
  const [said, setSaid] = useState<ShareSaid>(null)
  const send = async (what: SongToShare) => {
    setSaid(null)
    const link = await linkOf(what).catch(() => undefined)
    if (link === undefined) {
      setSaid('failed')
      return
    }
    if (link === null) {
      setSaid('tooLong')
      return
    }
    const title = what.kind === 'own' ? what.song.title : what.title
    const shared = await shareLink({ title, path: link })
    if (shared === 'copied') setSaid(what.kind === 'own' ? 'copied' : 'linked')
    else if (shared === 'failed') setSaid('failed')
  }
  return { share: (what) => void send(what), said }
}
