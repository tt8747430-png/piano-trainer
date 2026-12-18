import { useTranslation } from 'react-i18next'
import {
  IN_HAND,
  selectSheets,
  selectRecent,
  selectScratchName,
  useChordSheets,
} from '@/entities/chord-sheet'
import type { MenuAction } from '@/shared/ui'

export function useRecentSheets(
  sheetId: string | undefined,
  onOpen: (id: string | undefined) => void,
): MenuAction[] {
  const { t } = useTranslation('practice')
  const recent = useChordSheets(selectRecent)
  const sheets = useChordSheets(selectSheets)
  const scratchName = useChordSheets(selectScratchName)
  const open = sheetId ?? IN_HAND
  return [open, ...recent.filter((each) => each !== open)].flatMap((each): MenuAction[] => {
    const named =
      each === IN_HAND
        ? (scratchName ?? t('chordPlayer.untitled'))
        : sheets.find((sheet) => sheet.id === each)?.name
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
