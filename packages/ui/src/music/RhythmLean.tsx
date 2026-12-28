import { useTranslation } from 'react-i18next'
import { timingLean } from './timing-lean'

export function RhythmLean({ offsetMs }: { offsetMs: number | null }) {
  const { t } = useTranslation('player')
  const lean = timingLean(offsetMs)
  if (offsetMs === null || lean === null || lean === 'steady') return null
  return (
    <p className="text-center text-lg leading-natural font-semibold text-tint-yellow-text">
      {t(`rhythm.lean.${lean}`, { ms: Math.abs(offsetMs) })}
    </p>
  )
}
