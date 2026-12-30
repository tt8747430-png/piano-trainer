import { useTranslation } from 'react-i18next'
import { shareLink } from '@/shared/lib'
import { say } from '@piano/ui'
import type { SharedSong } from '@/entities/piece'
import { pieceLink, type PlayedAs } from './piece-link'
import { SHARED_SONG_PATH, songLinkData } from './song-link'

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
  const send = async (what: SongToShare) => {
    const link = await linkOf(what).catch(() => undefined)
    if (link === undefined) return say(t('common:shareFailed'))
    if (link === null) return say(t('shareTooLong'))
    const title = what.kind === 'music' ? what.song.title : what.title
    const shared = await shareLink({ title, path: link })
    if (shared === 'copied') say(t('shareCopied'))
    else if (shared === 'failed') say(t('common:shareFailed'))
  }
  return (what) => void send(what)
}
