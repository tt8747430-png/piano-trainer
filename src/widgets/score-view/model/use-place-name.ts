import { hundredths } from '@/shared/lib'
import { useTranslation } from 'react-i18next'
import { TICKS_PER_BEAT, type Tick } from '@piano/music'
import { barHolding, barNumberAt } from './system-bars'
import type { SystemBars } from './system-music'

export function usePlaceName(system: SystemBars): (tick: Tick) => string {
  const { t } = useTranslation('editor')
  return (tick) => {
    const into = tick - (barHolding(system, tick)?.start ?? tick)
    const beat = hundredths(into / TICKS_PER_BEAT + 1)
    return t('printed.placeAt', { bar: barNumberAt(system, tick), beat })
  }
}
