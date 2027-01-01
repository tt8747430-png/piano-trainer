import { useLocale } from '@piano/ui/lib'
import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { placeIn, useCollections, useLibraryLayout, usePermissions } from '@/entities/library'
import { entryTitles, type Entry } from '@/entities/piece'
import { ROW_ACTS, type MenuAction } from '@piano/ui'
import { MoveSheet } from './MoveSheet'
import { useLibraryActs } from './use-library-acts'

export function useSongActions(entry: Entry): {
  readonly actions: readonly MenuAction[]
  readonly sheet: ReactNode
} {
  const { t } = useTranslation('songs')
  const locale = useLocale()
  const layout = useLibraryLayout()
  const acts = useLibraryActs()
  const permits = usePermissions()
  const collections = useCollections('songs')
  const [moving, setMoving] = useState(false)
  const place = placeIn(layout, entry.id)
  const archived = place === 'archived'
  const playlist =
    place && place !== 'archived' && place.playlist
      ? layout.playlists.find((each) => each.id === place.playlist)
      : undefined
  const movable = permits('moveOut', {
    editable: playlist === undefined || collections.editing(playlist.id) !== undefined,
  })
  const actions: MenuAction[] = archived
    ? [
        {
          ...ROW_ACTS.restore,
          label: t('library.restore'),
          onSelect: () => acts.restore([entry.id]),
        },
      ]
    : [
        ...(movable
          ? [
              {
                ...ROW_ACTS.move,
                label: t('library.addToPlaylist'),
                onSelect: () => setMoving(true),
              },
            ]
          : []),
        {
          ...ROW_ACTS.archive,
          label: t('library.archive'),
          group: 'away',
          onSelect: () => acts.archive([entry.id]),
        },
      ]
  return {
    actions,
    sheet: (
      <MoveSheet
        moving={moving ? { songs: [entry.id], playlists: [] } : null}
        what={entryTitles(entry, locale).primary}
        onOpenChange={setMoving}
      />
    ),
  }
}
