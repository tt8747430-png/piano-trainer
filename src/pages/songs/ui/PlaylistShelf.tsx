import { DndContext } from '@dnd-kit/core'
import { restrictToVerticalAxis } from '@dnd-kit/modifiers'
import {
  rectSortingStrategy,
  SortableContext,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { usePlaylistName } from '@/entities/library'
import { useSortableList } from '@/shared/lib'
import { Group, HeadingAction, placeIn, useDragWords } from '@/shared/ui'
import { NO_FILTER } from '../model/songs-filter'
import { useLibraryPage, type LibraryPage } from '../model/use-library-page'
import { Playlists } from './Playlists'

const OWN_ORDER = { sort: 'played', direction: 'descending' } as const

type Look = 'rows' | 'grid'

function PlaylistOrder({ page, look }: { page: LibraryPage; look: Look }) {
  const nameOf = usePlaylistName()
  const views = new Map(page.view.playlists.map((each) => [each.playlist.id, each]))
  const list = useSortableList({
    ids: page.view.playlists.map((each) => each.playlist.id),
    onDrop: page.orderPlaylists,
  })
  const words = useDragWords((id) => {
    const each = views.get(String(id))
    return each
      ? { name: nameOf(each.playlist), ...placeIn(list.items, each.playlist.id) }
      : undefined
  })
  return (
    <DndContext
      {...list.dnd}
      accessibility={words}
      modifiers={look === 'rows' ? [restrictToVerticalAxis] : []}
    >
      <SortableContext
        items={[...list.items]}
        strategy={look === 'rows' ? verticalListSortingStrategy : rectSortingStrategy}
      >
        <Playlists page={page} look={look} ordered={list.items} />
      </SortableContext>
    </DndContext>
  )
}

export function PlaylistShelf({ look }: { look: Look }) {
  const { t } = useTranslation(['songs', 'common'])
  const page = useLibraryPage(null, NO_FILTER, { order: OWN_ORDER })
  const [ordering, setOrdering] = useState(false)
  const orders = page.view.playlists.length > 1
  return (
    <Group
      level="section"
      surface="bare"
      title={t('playlist.list')}
      action={
        orders ? (
          <HeadingAction
            label={t(ordering ? 'common:editMode.done' : 'common:editMode.edit')}
            onClick={() => setOrdering(!ordering)}
          />
        ) : undefined
      }
    >
      {ordering && orders ? (
        <PlaylistOrder page={page} look={look} />
      ) : (
        <Playlists page={page} look={look} />
      )}
    </Group>
  )
}
