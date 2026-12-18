import { useMemo } from 'react'
import { usePieces } from './context'
import { repertoire, type Repertoire } from './repertoire'
import { useSongs, useSongsRepository } from './songs'
import type { PiecesState } from './store'

const selectVersions = (state: PiecesState) => state.versions

export function useRepertoire(): Repertoire {
  const songs = useSongsRepository()
  const items = useSongs()
  const versions = usePieces(selectVersions)
  return useMemo(() => items && repertoire(songs, versions), [songs, versions, items])
}
