import { useTranslation } from 'react-i18next'
import {
  entryTitles,
  shownCredits,
  useCreditNames,
  useSongEditing,
  type Piece,
} from '@/entities/piece'
import { useLocale } from '@/shared/i18n'

export function useSongByline(piece: Piece): string {
  const { t } = useTranslation('piece')
  const subtitle = entryTitles(piece, useLocale()).secondary
  const said = useCreditNames()
  const [writer] = shownCredits(piece)
  const editing = useSongEditing(piece.id)
  return [
    subtitle ?? (writer && 'names' in writer ? said(writer.names) : undefined),
    editing ? t('settings.yourSong') : undefined,
  ]
    .filter(Boolean)
    .join(' · ')
}
