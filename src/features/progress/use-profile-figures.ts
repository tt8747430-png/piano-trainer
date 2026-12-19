import { useMemo } from 'react'
import { useLibrary } from '@/entities/library'
import { useEditableSongs } from '@/entities/piece'
import { profileFigures, useProgress, type ProfileFigures } from '@/entities/progress'
import { useTakes } from '@/entities/take'

export function useProfileFigures(): ProfileFigures {
  const progress = useProgress((state) => state)
  const recordings = useTakes((state) => state.takes.length)
  const personalSongs = useEditableSongs().length
  const playlists = useLibrary((state) => state.collections.length)
  return useMemo(
    () => profileFigures(progress, { recordings, personalSongs, playlists }),
    [progress, recordings, personalSongs, playlists],
  )
}
