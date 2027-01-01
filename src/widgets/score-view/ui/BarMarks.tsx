import { Fragment } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '@piano/ui/lib'
import { barRef } from '@piano/music/notation'
import type { ScoreLayout } from '@piano/ui/score'
import type { Printed } from '../model/printed'
import type { SheetGestures } from '../model/sheet-gestures'
import { barNumberOf } from '../model/system-bars'
import type { SystemBars } from '../model/system-music'
import { boxAround } from '../model/target-box'
import { PrintedEdit } from './PrintedEdit'
import { ScoreTarget } from './ScoreTarget'
import { useDragAlong } from './use-drag-along'
import { useMoveGrab } from './use-move-grab'
import { useTouchTarget } from './use-touch-target'

const REACH = 6

const PLACEABLE: ReadonlySet<string> = new Set([
  'rehearsal',
  'segno',
  'coda',
  'times',
  'fine',
  'toCoda',
  'jump',
])

type BarMark = NonNullable<ScoreLayout['barMarks']>[number]

function printedOf(sign: BarMark, system: SystemBars, bar: number): Printed {
  const placed = system.bars[sign.measure]
  if (sign.kind === 'barline') {
    const into = placed?.bar.midBarlines?.[sign.nth ?? 0]?.at ?? 0
    return { kind: 'repeats', bar, at: (placed?.start ?? 0) + into }
  }
  if (sign.kind !== 'tempo') return { kind: sign.kind === 'rehearsal' ? 'bars' : 'repeats', bar }
  const into = placed?.bar.tempoChanges?.[sign.nth ?? 0]?.at ?? 0
  return { kind: 'tempoChange', at: (placed?.start ?? 0) + into }
}

export function BarMarks({
  layout,
  system,
  caretBar,
  onItemMove,
  onEndingStretch,
}: {
  layout: ScoreLayout
  system: SystemBars
  caretBar: number | undefined
  onItemMove: SheetGestures['onItemMove']
  onEndingStretch: SheetGestures['onEndingStretch']
}) {
  const { t } = useTranslation('editor')
  const least = useTouchTarget()
  const move = useMoveGrab(layout, onItemMove)
  const bars = system.bars.map((placed) => placed.index)
  const stretch = useDragAlong<{ from: number; x: number }>({
    places: bars,
    xOf: (bar) => {
      const measure = layout.measures[bars.indexOf(bar)]
      return measure ? measure.x + measure.width : 0
    },
    onMove: (item, to, joins) => onEndingStretch(item.from, to, joins),
    chosen: (item) => item.from === caretBar,
  })
  return (layout.barMarks ?? []).map((sign) => {
    const bar = bars[sign.measure] ?? 0
    const placeable = PLACEABLE.has(sign.kind)
    const chosen = bar === caretBar
    return (
      <Fragment key={`${sign.measure} ${sign.kind} ${sign.nth ?? 0}`}>
        <PrintedEdit
          printed={printedOf(sign, system, bar)}
          trigger={
            <ScoreTarget
              name={t('printed.markAt', {
                mark: t(`printed.barMark.${sign.kind}`),
                bar: barNumberOf(system, bar),
              })}
              box={boxAround(sign, REACH)}
              data-slot="bar-mark-target"
              drags={placeable && chosen}
              onPointerDown={
                placeable
                  ? (event) => move({ ref: barRef(bar), part: sign.kind }, event, chosen)
                  : undefined
              }
            />
          }
        />
        {sign.kind === 'ending' ? (
          <span
            role="presentation"
            title={t('printed.endingEnd')}
            aria-label={t('printed.endingEnd')}
            data-slot="ending-end"
            onPointerDown={stretch({ from: bar, x: sign.right })}
            onClick={(event) => event.stopPropagation()}
            className={cn('absolute z-score-grip cursor-ew-resize', chosen && 'touch-none')}
            style={{
              left: sign.right - least / 2,
              top: sign.top - REACH,
              width: least,
              height: sign.bottom - sign.top + 2 * REACH,
            }}
          />
        ) : null}
      </Fragment>
    )
  })
}
