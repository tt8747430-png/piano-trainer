import { useTranslation } from 'react-i18next'
import type { BarRange } from '@/features/playback'
import { PRINTED_PART } from '../model/printed'
import { useTouchTarget } from './use-touch-target'

export function SectionLoopButton({
  name,
  range,
  loop,
  onLoop,
}: {
  name: string
  range: BarRange
  loop: BarRange | null
  onLoop: (loop: BarRange | null) => void
}) {
  const { t } = useTranslation('music')
  const looped = loop?.first === range.first && loop.last === range.last
  const said = t('sheet.loopSection', { name })
  return (
    <button
      type="button"
      data-slot="section-loop"
      aria-label={said}
      aria-pressed={looped}
      title={said}
      onClick={() => onLoop(looped ? null : range)}
      className={PRINTED_PART}
      style={{ '--reach': `${useTouchTarget()}px` }}
    >
      {name}
    </button>
  )
}
