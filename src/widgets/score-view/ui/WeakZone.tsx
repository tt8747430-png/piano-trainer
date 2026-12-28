import { Repeat } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { BarRange } from '@/features/playback'
import { printedBarNumber, type BarMarks } from '@piano/music'
import { barsBand, ScoreMark, type ScoreLayout } from '@piano/ui/score'

export function WeakZone({
  layout,
  zone,
  firstBar,
  bars,
  pickup,
  onLoop,
}: {
  layout: ScoreLayout
  zone: BarRange
  firstBar: number
  bars: readonly BarMarks[]
  pickup: boolean
  onLoop: (loop: BarRange) => void
}) {
  const { t } = useTranslation('music')
  const lastBar = firstBar + layout.measures.length - 1
  if (zone.last < firstBar || zone.first > lastBar) return null
  const box = barsBand(
    layout,
    Math.max(zone.first, firstBar) - firstBar,
    Math.min(zone.last, lastBar) - firstBar,
    { top: layout.staffTop, bottom: layout.staffBottom },
  )
  const number = (bar: number) => printedBarNumber(bars, bar, pickup)
  return (
    <>
      <ScoreMark kind="weak" box={box} />
      {zone.last <= lastBar ? (
        <button
          type="button"
          aria-label={
            zone.first === zone.last
              ? t('sheet.loopWeakBar', { n: number(zone.first) })
              : t('sheet.loopWeakBars', { first: number(zone.first), last: number(zone.last) })
          }
          onClick={() => onLoop(zone)}
          className="absolute z-10 grid size-11 -translate-x-full -translate-y-full place-items-end pb-1"
          style={{ left: box.left + box.width, top: box.top }}
        >
          <span className="grid size-6 place-items-center rounded-inner bg-destructive text-destructive-foreground reacts">
            <Repeat aria-hidden className="size-4" />
          </span>
        </button>
      ) : null}
    </>
  )
}
