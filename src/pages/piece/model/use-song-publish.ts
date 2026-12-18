import { useMemo } from 'react'
import type { SongGenre } from '@/entities/library'
import { entryTitles, isDegreePiece, isPersonalSongId, musicOf, type Piece } from '@/entities/piece'
import { useRecordFirst } from '@/features/progress'
import { usePublish, type PublishItem } from '@/features/share'
import { useLocale } from '@/shared/i18n'
import { useSongDetails } from './use-song-details'

const GENRE_TAG = {
  hymn: 'Hymn',
  worship: 'Worship',
  christmas: 'Christmas',
  folk: 'Folk',
  classical: 'Classical',
  pop: 'Pop',
  jazz: 'Jazz',
  children: 'Children',
  study: 'Study',
} as const satisfies Record<SongGenre, string>

export function useSongPublish(piece: Piece) {
  const locale = useLocale()
  const title = entryTitles(piece, locale).primary
  const own = isPersonalSongId(piece.id) ? piece.id : null
  const details = useSongDetails(piece.id)
  const item = useMemo((): PublishItem | null => {
    if (!own || isDegreePiece(piece)) return null
    const music = musicOf(piece)
    return {
      kind: 'song',
      sourceId: own,
      title,
      meta: { key: music.key, meter: music.meter },
      body: { title, ...music },
      ...(music.header?.composer ? { composer: music.header.composer } : {}),
      tags: [...(details.genre ? [GENRE_TAG[details.genre]] : []), ...details.tags],
    }
  }, [own, piece, title, details])
  const published = useRecordFirst('published')
  return { item, title, publishing: usePublish(item, published) }
}
