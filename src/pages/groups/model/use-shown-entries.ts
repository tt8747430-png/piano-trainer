import { useMemo } from 'react'
import { useRepertoire } from '@/entities/piece'
import { readSharedEntries, type SharedEntry } from '@/features/share'
import type { SharedPlaylist } from '@/shared/api/groups'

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
