import { useLocale } from '@piano/ui/lib'
import { entryTitles, useRepertoire } from '@/entities/piece'

export function useSongTitle(pieceId: string): string {
  const locale = useLocale()
  const entry = useRepertoire().entry(pieceId)
  return entry ? entryTitles(entry, locale).primary : pieceId
}
