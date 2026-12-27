import { DndContext } from '@dnd-kit/core'
import { restrictToVerticalAxis } from '@dnd-kit/modifiers'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { usePlaylistName } from '@/entities/library'
import { cn, useSortableItem, useSortableList } from '@/shared/lib'
import { DragHandle, Group, HeadingAction, placeIn, useDragWords } from '@/shared/ui'
import { PlaylistFace } from '@/widgets/collection'
import { NO_FILTER } from '../model/songs-filter'
import { useLibraryPage, type LibraryPage } from '../model/use-library-page'
import { Playlists } from './Playlists'

const OWN_ORDER = { sort: 'played', direction: 'descending' } as const

function OrderedRow({ id, name, children }: { id: string; name: string; children: ReactNode }) {
  const { t } = useTranslation('songs')
  const { setNodeRef, attributes, listeners, style, isDragging } = useSortableItem({ id })
  return (
    <li
      ref={setNodeRef}
      style={style}
      className={cn(
        'relative flex min-h-16 items-center gap-3 bg-card ps-4 pe-1',
        isDragging && 'z-10 elevation-float',
      )}
    >
      <div className="flex min-w-0 flex-1 items-center gap-3 py-2">{children}</div>
      <DragHandle label={t('drag.move', { name })} {...attributes} {...listeners} />
    </li>
  )
}

function PlaylistOrder({ page }: { page: LibraryPage }) {
  const { t } = useTranslation('songs')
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
    <DndContext {...list.dnd} accessibility={words} modifiers={[restrictToVerticalAxis]}>
      <SortableContext items={[...list.items]} strategy={verticalListSortingStrategy}>
        <Group label={t('playlist.list')} list>
          {list.items.map((id) => {
            const each = views.get(id)
            return each ? (
              <OrderedRow key={id} id={id} name={nameOf(each.playlist)}>
                <PlaylistFace playlist={each.playlist} holds={each} />
              </OrderedRow>
            ) : null
          })}
        </Group>
      </SortableContext>
    </DndContext>
  )
}

export function PlaylistShelf({ look }: { look: 'rows' | 'grid' }) {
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
      {ordering && orders ? <PlaylistOrder page={page} /> : <Playlists page={page} look={look} />}
    </Group>
  )
}
