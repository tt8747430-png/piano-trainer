import { useTranslation } from 'react-i18next'
import type { Barline } from '@piano/music'
import type { ScoreLayout } from '@piano/ui/score'
import { barNumberOf } from '../model/system-bars'
import type { SystemBars } from '../model/system-music'
import { PrintedEdit } from './PrintedEdit'
import { ScoreTarget } from './ScoreTarget'

const REACH = 10

type PrintedBarline = 'repeatStart' | 'repeatEnd' | Exclude<Barline, 'repeat'>

export function Barlines({ layout, system }: { layout: ScoreLayout; system: SystemBars }) {
  const { t } = useTranslation('editor')
  const signs = system.bars.flatMap(({ index, bar }, at) => {
    const measure = layout.measures[at]
    if (!measure) return []
    const end = bar.barline
    const printed: { readonly kind: PrintedBarline; readonly x: number }[] = []
    if (bar.repeatStart) printed.push({ kind: 'repeatStart', x: measure.x })
    if (end)
      printed.push({ kind: end === 'repeat' ? 'repeatEnd' : end, x: measure.x + measure.width })
    return printed.map((sign) => ({ ...sign, index }))
  })
  return signs.map(({ kind, x, index }) => (
    <PrintedEdit
      key={`${index} ${kind}`}
      printed={{ kind: 'repeats', bar: index }}
      trigger={
        <ScoreTarget
          name={t('printed.markAt', {
            mark: t(`barline.${kind}`),
            bar: barNumberOf(system, index),
          })}
          box={{
            left: x - REACH,
            top: layout.staffTop,
            width: 2 * REACH,
            height: layout.staffBottom - layout.staffTop,
          }}
          data-slot="barline-target"
        />
      }
    />
  ))
}
