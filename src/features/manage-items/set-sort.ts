import {
  sortStarts,
  type LibrarySort,
  type LibraryStore,
  type SortDirection,
} from '@/entities/library'

export function setSort(store: LibraryStore, sort: LibrarySort): void {
  store.setState({ sort, direction: sortStarts(sort) })
}

export function setSortDirection(store: LibraryStore, direction: SortDirection): void {
  store.setState({ direction })
}
