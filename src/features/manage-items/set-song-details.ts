import {
  isEmptyDetails,
  NO_DETAILS,
  MOST_TAGS,
  type LibraryStore,
  type SongDetails,
} from '@/entities/library'
import type { PieceId } from '@/entities/piece'
import { tagsOf } from '@/shared/lib'

export function setSongDetails(
  store: LibraryStore,
  id: PieceId,
  change: Partial<SongDetails>,
): void {
  const { [id]: was, ...rest } = store.getState().songDetails
  const next = { ...NO_DETAILS, ...was, ...change }
  const details: SongDetails = { ...next, tags: tagsOf(next.tags, MOST_TAGS) }
  store.setState({ songDetails: isEmptyDetails(details) ? rest : { ...rest, [id]: details } })
}
