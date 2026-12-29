import { useKeyName } from '@piano/ui/lib'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import type { Key } from '@piano/music'
import { STANDARD_TUNING, tuningOf } from '@/shared/lib/schedule'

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
  return (
    <>
      <div className="@container">
        <dl className="flex items-stretch large-text:flex-col @max-[20rem]:flex-col">
          {facts.map((fact, at) => (
            <div
              key={fact.name}
              className="relative flex min-w-0 flex-auto flex-col gap-0.5 border-l border-border px-4 landscape-phone:px-3 first:border-l-0 first:pl-0 last:pr-0 large-text:flex-row large-text:items-baseline large-text:justify-between large-text:border-l-0 large-text:px-0 @max-[20rem]:flex-row @max-[20rem]:items-baseline @max-[20rem]:justify-between @max-[20rem]:border-l-0 @max-[20rem]:px-0 has-[a:hover]:[&_dd]:underline"
            >
              <dt className="text-sm text-muted-foreground">{fact.name}</dt>
              <dd className="text-lg font-semibold tabular-nums">
                {at === 0 && keyLink ? keyLink(fact.value) : fact.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
      {tuning === STANDARD_TUNING ? null : (
        <p className="text-sm text-pretty text-muted-foreground">
          {t('tuning.about', { hz: tuning })}
        </p>
      )}
    </>
  )
}
