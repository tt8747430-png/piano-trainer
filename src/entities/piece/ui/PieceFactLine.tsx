import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { useKeyName } from '@/shared/i18n'
import type { Key } from '@/shared/lib/music'
import { STANDARD_TUNING, tuningOf } from '@/shared/lib/schedule'
import { InfoTip } from '@/shared/ui'
import { pieceKey, type Piece } from '../model/types'
import { playedRecording } from '../model/recordings'
import { useTempoText } from './use-tempo-text'

export function PieceFactLine({
  piece,
  played,
  keyLink,
}: {
  piece: Piece
  played?: Key
  keyLink?: (value: ReactNode) => ReactNode
}) {
  const { t } = useTranslation(['piece', 'music'])
  const tempo = useTempoText(piece)
  const keyName = useKeyName()
  const facts: { name: string; value: ReactNode }[] = [
    {
      name: t('music:key.label'),
      value: <span>{keyName(played ?? pieceKey(piece))}</span>,
    },
    { name: t('time'), value: piece.meter },
    { name: t('tempo'), value: tempo },
  ]
  const tuning = tuningOf(playedRecording(piece))
  if (tuning !== STANDARD_TUNING)
    facts.push({
      name: t('tuning.label'),
      value: (
        <span className="inline-flex items-center gap-1">
          {t('tuning.value', { hz: tuning })}
          <InfoTip name={t('tuning.label')}>{t('tuning.about', { hz: tuning })}</InfoTip>
        </span>
      ),
    })
  return (
    <dl className="flex items-stretch large-text:flex-col">
      {facts.map((fact, at) => (
        <div
          key={fact.name}
          className="relative flex min-w-0 flex-1 flex-col gap-0.5 border-l border-border pl-4 narrow-phone:flex-auto narrow-phone:pl-3 landscape-phone:flex-auto landscape-phone:pl-3 first:border-l-0 first:pl-0 large-text:flex-row large-text:items-baseline large-text:justify-between large-text:border-l-0 large-text:pl-0 has-[a:hover]:[&_dd]:underline"
        >
          <dt className="text-footnote text-muted-foreground">{fact.name}</dt>
          <dd className="text-lg font-semibold tabular-nums">
            {at === 0 && keyLink ? keyLink(fact.value) : fact.value}
          </dd>
        </div>
      ))}
    </dl>
  )
}
