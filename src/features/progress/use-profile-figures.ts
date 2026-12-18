import { useMemo } from 'react'
import { useLibrary } from '@/entities/library'
import { usePieces } from '@/entities/piece'
import { profileFigures, useProgress, type ProfileFigures } from '@/entities/progress'
import { useTakes } from '@/entities/take'

export function useProfileFigures(): ProfileFigures {
  const progress = useProgress((state) => state)
  const recordings = useTakes((state) => state.takes.length)
  const personalSongs = usePieces((state) => state.songs.length)
  const folders = useLibrary((state) => state.folders.length)
  return useMemo(
    () => profileFigures(progress, { recordings, personalSongs, folders }),
    [progress, recordings, personalSongs, folders],
  )
}
