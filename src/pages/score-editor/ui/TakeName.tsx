import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import type { Take } from '@/entities/take'
import { clockTime } from '../model/clock-time'
import { useTakeMade, useTakeTitle } from '../model/use-take-title'

export function TakeName({ take, title }: { take: Take; title?: ReactNode }) {
  const { t } = useTranslation(['editor', 'music'])
  const name = useTakeTitle(take)
  const made = useTakeMade(take)
  const detail = t('recorder.detail', {
    length: clockTime(take.length),
    bpm: t('music:bpm', { tempo: take.tempo }),
  })
  return (
    <p className="flex min-w-0 flex-col">
      <span className="truncate font-semibold">{title ?? name}</span>
      <span className="line-clamp-2 text-sm text-pretty text-muted-foreground tabular-nums">
        {take.name === undefined ? detail : `${made} · ${detail}`}
      </span>
    </p>
  )
}
