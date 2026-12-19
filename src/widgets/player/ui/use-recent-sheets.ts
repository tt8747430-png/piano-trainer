import { useTranslation } from 'react-i18next'
import { IN_HAND, selectChordTracks, selectChordTrackSongs, usePieces } from '@/entities/piece'
import type { MenuAction } from '@/shared/ui'

export function useRecentSheets(
  sheetId: string | undefined,
  onOpen: (id: string | undefined) => void,
): MenuAction[] {
  const { t } = useTranslation('practice')
  const { recent, inHand } = usePieces(selectChordTracks)
  const songs = usePieces(selectChordTrackSongs)
  const open = sheetId ?? IN_HAND
  return [open, ...recent.filter((each) => each !== open)].flatMap((each): MenuAction[] => {
    const named =
      each === IN_HAND
        ? (inHand.name ?? t('chordPlayer.untitled'))
        : songs.find((song) => song.id === each)?.title
    if (named === undefined) return []
    return [
      {
        key: each,
        label: named,
        checked: each === open,
        onSelect: () => onOpen(each === IN_HAND ? undefined : each),
      },
    ]
  })
}
