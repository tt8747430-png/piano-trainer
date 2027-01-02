import { useMemo } from 'react'
import { useRepertoire } from '@/entities/piece'
import type { SharedPlaylist } from '@/shared/api/groups'
import { readSharedEntries, type SharedEntry } from './playlist-share'

export function useShownEntries(
  songs: SharedPlaylist['songs'] | undefined,
): readonly SharedEntry[] {
  const repertoire = useRepertoire()
  return useMemo(
    () =>
      readSharedEntries(songs ?? []).filter((entry) => {
        if (entry.kind === 'own') return true
        const piece = repertoire.entry(entry.id)
        return piece !== undefined && piece.kind !== 'listing'
      }),
    [songs, repertoire],
  )
}
