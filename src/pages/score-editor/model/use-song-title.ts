import { entryTitles, useRepertoire } from '@/entities/piece'
import { useLocale } from '@/shared/i18n'

export function useSongTitle(pieceId: string): string {
  const locale = useLocale()
  const entry = useRepertoire().entry(pieceId)
  return entry ? entryTitles(entry, locale).primary : pieceId
}
