import { useLocale } from '@piano/ui/lib'
import { useState, type ReactNode } from 'react'
import { placeIn, useCollections, useLibraryLayout, usePermissions } from '@/entities/library'
import { entryTitles, type Entry } from '@/entities/piece'
import type { SongActs } from '../model/song-actions'
import { MoveSheet } from './MoveSheet'
import { useLibraryActs } from './use-library-acts'

export function useSongActions(entry: Entry): {
  readonly acts: Pick<SongActs, 'move' | 'archive' | 'restore'>
  readonly sheet: ReactNode
} {
  const locale = useLocale()
  const layout = useLibraryLayout()
  const acts = useLibraryActs()
  const permits = usePermissions()
  const collections = useCollections('songs')
  const [moving, setMoving] = useState(false)
  const place = placeIn(layout, entry.id)
  const playlist = typeof place === 'object' ? (place?.playlist ?? null) : null
  const movable = permits('moveOut', {
    editable: playlist === null || collections.editing(playlist) !== undefined,
  })
  return {
    acts:
      place === 'archived'
        ? { restore: () => acts.restore([entry.id]) }
        : place === 'trashed'
          ? { restore: () => acts.untrash([entry.id]) }
          : {
              move: movable && (() => setMoving(true)),
              archive: () => acts.archive([entry.id]),
            },
    sheet: (
      <MoveSheet
        moving={moving ? { songs: [entry.id], playlists: [] } : null}
        what={entryTitles(entry, locale).primary}
        onOpenChange={setMoving}
      />
    ),
  }
}
