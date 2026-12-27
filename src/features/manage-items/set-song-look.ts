import type { CoverLook } from '@piano/ui/music'
import type { LibraryStore } from '@/entities/library'
import type { PieceId } from '@/entities/piece'

export function setSongLook(store: LibraryStore, id: PieceId, look: CoverLook | null): void {
  const { [id]: _was, ...rest } = store.getState().songLooks
  store.setState({ songLooks: look ? { ...rest, [id]: look } : rest })
}
