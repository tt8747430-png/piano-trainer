import { useLocale } from '@piano/ui/lib'
import { useTranslation } from 'react-i18next'
import { factsOf, isPiece, type Entry } from '@/entities/piece'
import {
  selectIsLearned,
  selectPractised,
  selectSongPlay,
  useProgress,
  type SongPlay,
} from '@/entities/progress'
import { pieceStepId } from '@/entities/step'
import { daySaid, useNow } from '@/shared/lib'
import { printedBarNumber, barsCounted } from '@piano/music'

interface SongStanding {
  readonly status: string
  readonly when: string | null
  readonly stopped: SongPlay | undefined
}

export function useSongStanding(entry: Entry): SongStanding {
  const { t } = useTranslation(['songs', 'common'])
  const locale = useLocale()
  const now = useNow()
  const learned = useProgress(selectIsLearned(pieceStepId(entry.id)))
  const at = useProgress((state) => selectPractised(state)[entry.id])
  const play = useProgress(selectSongPlay(entry.id))
  const { added } = entry
  const stopped = !learned && play && play.at > 0 && play.at < play.bars ? play : undefined
  const status = learned
    ? t('common:learned.done')
    : stopped
      ? t('continue.bar', {
          bar: printedBarNumber(
            isPiece(entry) ? factsOf(entry).bars : [],
            stopped.at,
            stopped.pickup,
          ),
          total: barsCounted(stopped.bars, stopped.pickup),
        })
      : at
        ? t('row.learning')
        : t('row.notStarted')
  const when = at
    ? daySaid(at, locale, now)
    : added
      ? t('row.added', { when: daySaid(added, locale, now, false) })
      : null
  return { status, when, stopped }
}

export function useSongStatus(entry: Entry): string {
  const { status, when } = useSongStanding(entry)
  return when === null ? status : `${status} · ${when}`
}
