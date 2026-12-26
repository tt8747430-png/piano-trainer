import { Eye, EyeOff, FolderInput, PencilLine, RotateCcw, Trash2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import {
  arrangedItems,
  arrangedPlaces,
  moveItem,
  renameItem,
  setItemHidden,
  shelve,
  usePracticeLibraryStoreApi,
  usePracticeShelf,
  type ArrangedPlace,
  type PracticeShelf,
} from '@/entities/practice-library'
import { sayUndo } from '@/shared/ui'
import { HIDDEN, PERSONAL, type LibraryGroup, type LibraryItem } from './library-view'
import type { LibraryKind } from './library-words'

export type ArrangeSheet =
  | { readonly kind: 'renameItem'; readonly id: string; readonly name: string }
  | { readonly kind: 'renamePlace'; readonly id: string; readonly name: string }
  | { readonly kind: 'move'; readonly id: string; readonly name: string; readonly home: string }
  | { readonly kind: 'newFolder' }

interface ArrangedLibraryView {
  readonly places: readonly ArrangedPlace[]
  readonly groups: readonly LibraryGroup[]
  readonly items: readonly LibraryItem[]
}

export interface PlacedItem extends LibraryItem {
  readonly home: string
  readonly renamed: boolean
}

export function useLibraryArrangement({
  kind,
  items,
  groups,
}: {
  kind: LibraryKind
  items: readonly LibraryItem[]
  groups: readonly LibraryGroup[]
}): {
  readonly places: readonly ArrangedPlace[]
  readonly groups: readonly LibraryGroup[]
  readonly items: readonly PlacedItem[]
} {
  const shelf = usePracticeShelf(kind)
  const places = arrangedPlaces(groups, shelf)
  const rows = arrangedItems(items, places, shelf).map((item): PlacedItem => {
    const hiddenHere = item.hide ? item.hide.hidden : item.hidden
    return {
      ...item,
      group: hiddenHere || item.home === HIDDEN ? HIDDEN : item.group,
    }
  })
  return {
    places,
    groups: places
      .filter((place) => !place.hidden)
      .map((place) => ({ id: place.id, name: place.name })),
    items: rows,
  }
}

export function useArrangedLibrary({
  kind,
  items,
  groups,
  onSheet,
}: {
  kind: LibraryKind
  items: readonly LibraryItem[]
  groups: readonly LibraryGroup[]
  onSheet: (sheet: ArrangeSheet) => void
}): ArrangedLibraryView {
  const { t } = useTranslation(['practice', 'common'])
  const store = usePracticeLibraryStoreApi()
  const arranged = useLibraryArrangement({ kind, items, groups })
  const change = (apply: (shelf: PracticeShelf) => PracticeShelf) => shelve(store, kind, apply)
  const rows = arranged.items.map((item): LibraryItem => {
    const setHidden = (hidden: boolean) => {
      if (item.hide) item.hide.toggle()
      else change((each) => setItemHidden(each, item.id, hidden))
      sayUndo(t(hidden ? 'library.edit.hidden' : 'library.edit.shown', { name: item.name }), () =>
        item.hide ? item.hide.toggle() : change((each) => setItemHidden(each, item.id, !hidden)),
      )
    }
    return {
      ...item,
      actions: [
        ...item.actions,
        {
          key: 'rename',
          label: t('library.edit.rename'),
          icon: PencilLine,
          paint: 'sky',
          group: 'arrange',
          onSelect: () => onSheet({ kind: 'renameItem', id: item.id, name: item.name }),
        },
        ...(item.home === PERSONAL || item.home === HIDDEN
          ? []
          : [
              {
                key: 'move',
                label: t('library.edit.move'),
                icon: FolderInput,
                paint: 'lilac' as const,
                group: 'arrange',
                onSelect: () =>
                  onSheet({ kind: 'move', id: item.id, name: item.name, home: item.home }),
              },
            ]),
        item.group === HIDDEN
          ? {
              key: 'show',
              label: t('library.edit.show'),
              icon: Eye,
              paint: 'grass' as const,
              group: 'arrange',
              onSelect: () => setHidden(false),
            }
          : {
              key: 'hide',
              label: t('library.edit.hide'),
              icon: EyeOff,
              paint: 'sand' as const,
              group: 'arrange',
              onSelect: () => setHidden(true),
            },
        ...(item.renamed
          ? [
              {
                key: 'restore',
                label: t('library.edit.restore'),
                icon: RotateCcw,
                paint: 'sky' as const,
                group: 'arrange',
                onSelect: () => change((each) => renameItem(each, item.id, '')),
              },
            ]
          : []),
        ...(item.remove
          ? [
              {
                key: 'delete',
                label: t('common:item.delete'),
                icon: Trash2,
                paint: 'plain' as const,
                group: 'delete',
                destructive: true,
                onSelect: () =>
                  sayUndo(t('common:item.deleted', { title: item.name }), item.remove?.()),
              },
            ]
          : []),
      ],
    }
  })
  return { places: arranged.places, groups: arranged.groups, items: rows }
}

export function useMoveItem(kind: LibraryKind) {
  const { t } = useTranslation('practice')
  const store = usePracticeLibraryStoreApi()
  return (item: { id: string; name: string; home: string }, to: ArrangedPlace) => {
    const state = store.getState()
    const before =
      state.collections.find((each) => each.kind === kind && each.items.includes(item.id))?.id ??
      state.arrangements[kind].placed[item.id] ??
      item.home
    shelve(store, kind, (each) => moveItem(each, item.id, to.id, item.home))
    sayUndo(t('library.edit.moved', { name: item.name, place: to.name }), () =>
      shelve(store, kind, (each) => moveItem(each, item.id, before, item.home)),
    )
  }
}
