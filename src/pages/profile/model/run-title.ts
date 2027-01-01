import { useLocale } from '@piano/ui/lib'
import { entryTitles, useRepertoire } from '@/entities/piece'
import type { PlayedRun } from '@/entities/progress'

const SONG_PATH = /^\/play\/([^/?#]+)(?:[?#]|$)/

export function runTitle(
  { title, href }: Pick<PlayedRun, 'title' | 'href'>,
  titleOf: (pieceId: string) => string | undefined,
): string {
  const pieceId = SONG_PATH.exec(href)?.[1]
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
