import { useTranslation } from 'react-i18next'
import { say } from '@piano/ui'
import type { SharedSong } from '@/entities/piece'
import { pieceLink, type PlayedAs } from './piece-link'
import { SHARED_SONG_PATH, songLinkData } from './song-link'
import { useShareLink } from './use-share-link'

export type SongToShare =
  | { readonly kind: 'music'; readonly song: SharedSong }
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

export function useShareSong(): (what: SongToShare) => void {
  const { t } = useTranslation(['piece', 'common'])
  const shareLink = useShareLink()
  const send = async (what: SongToShare) => {
    const link = await linkOf(what).catch(() => undefined)
    if (link === undefined) return say(t('common:shareFailed'))
    if (link === null) return say(t('shareTooLong'))
    const title = what.kind === 'music' ? what.song.title : what.title
    await shareLink({ title, path: link })
  }
  return (what) => void send(what)
}
