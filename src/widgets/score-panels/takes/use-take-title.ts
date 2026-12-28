import { useTranslation } from 'react-i18next'
import { useLocale } from '@piano/ui/lib'
import type { Take } from '@/entities/take'
import { clockTime } from '@/features/edit-score'
import { momentSaid } from '@/shared/lib'

export function useTakeMade(take: Take): string {
  return momentSaid(take.made, useLocale())
}

export function useTakeTitle(take: Take): string {
  const made = useTakeMade(take)
  return take.name ?? made
}

export function useTakeDetail(take: Take): string {
  const { t } = useTranslation(['editor', 'music'])
  const made = useTakeMade(take)
  const detail = t('recorder.detail', {
    length: clockTime(take.length),
    bpm: t('music:bpm', { tempo: take.tempo }),
  })
  return take.name === undefined ? detail : `${made} · ${detail}`
}
