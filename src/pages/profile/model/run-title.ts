import { useLocale } from '@piano/ui/lib'
import { entryTitles, useRepertoire } from '@/entities/piece'
import type { PlayedRun } from '@/entities/progress'
import { songOfRun } from '@/widgets/practice-days'

export function runTitle(
  { title, href }: Pick<PlayedRun, 'title' | 'href'>,
  titleOf: (pieceId: string) => string | undefined,
): string {
  const pieceId = songOfRun({ href })
  return (pieceId === undefined ? undefined : titleOf(pieceId)) ?? title
}

export function useRunTitle(): (run: PlayedRun) => string {
  const locale = useLocale()
  const repertoire = useRepertoire()
  return (run) =>
    runTitle(run, (pieceId) => {
      const entry = repertoire.entry(pieceId)
      return entry ? entryTitles(entry, locale).primary : undefined
    })
}
