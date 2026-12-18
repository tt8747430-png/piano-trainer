import { useTranslation } from 'react-i18next'
import {
  entryTitles,
  isPersonalSongId,
  shownCredits,
  useCreditNames,
  type Piece,
} from '@/entities/piece'
import { useLocale } from '@/shared/i18n'

export function useSongByline(piece: Piece): string {
  const { t } = useTranslation('piece')
  const subtitle = entryTitles(piece, useLocale()).secondary
  const said = useCreditNames()
  const [writer] = shownCredits(piece)
  return [
    subtitle ?? (writer && 'names' in writer ? said(writer.names) : undefined),
    isPersonalSongId(piece.id) ? t('settings.yourSong') : undefined,
  ]
    .filter(Boolean)
    .join(' · ')
}
