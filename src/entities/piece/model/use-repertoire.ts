import { useMemo } from 'react'
import { usePieces } from './context'
import { repertoire, type Repertoire } from './repertoire'
import { useEditableSongs, useSongsRepository } from './songs'
import type { PiecesState } from './store'

const selectVersions = (state: PiecesState) => state.versions

export function useRepertoire(): Repertoire {
  const songs = useSongsRepository()
  const personalSongs = useEditableSongs()
  const versions = usePieces(selectVersions)
  return useMemo(() => repertoire(songs, versions, personalSongs), [songs, versions, personalSongs])
}
