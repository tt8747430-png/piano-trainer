import { foldText, useLocale } from '@piano/ui/lib'
import { useMemo } from 'react'
import type { SongGenre } from '@/entities/library'
import {
  entryTitles,
  isDegreePiece,
  musicOf,
  openingOf,
  savedMusic,
  useSongEditing,
  type Piece,
} from '@/entities/piece'
import { useRecordFirst } from '@/features/progress'
import { usePublish, type PublishItem } from '@/features/share'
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
  const editable = useSongEditing(piece.id) !== undefined
  const details = useSongDetails(piece.id)
  const item = useMemo((): PublishItem | null => {
    if (!editable || isDegreePiece(piece)) return null
    const music = musicOf(piece)
    const genre = details.genre && GENRE_TAG[details.genre]
    return {
      kind: 'song',
      sourceId: piece.id,
      title,
      meta: { key: music.key, meter: music.meter },
      ...openingOf(music),
      body: { ...savedMusic(music), title },
      ...(music.header?.composer ? { composer: music.header.composer } : {}),
      tags: genre
        ? [genre, ...details.tags.filter((tag) => foldText(tag) !== foldText(genre))]
        : details.tags,
    }
  }, [editable, piece, title, details])
  const published = useRecordFirst('published')
  return { item, title, publishing: usePublish(item, published) }
}
