import type { Ref } from 'react'
import { useTranslation } from 'react-i18next'
import { staffHeight } from './size'
import { StaffPlace } from './StaffPlace'

export interface SkeletonBars {
  readonly at: number
  readonly of: number
}

export function ScoreSkeleton({
  systems,
  staves,
  scale = 1,
  height,
  bars,
  place,
}: {
  place?: Ref<HTMLDivElement> | undefined
  systems: number
  staves: number
  scale?: number
  height?: number | undefined
  bars?: SkeletonBars | undefined
}) {
  const { t } = useTranslation('music')
  const each = height ?? staffHeight(undefined, staves)
  return (
    <div
      ref={place}
      data-slot="score-skeleton"
      style={{ height: Math.max(1, systems) * each * scale }}
      className="relative flex flex-col"
    >
      {Array.from({ length: Math.max(1, systems) }, (_, at) => (
        <StaffPlace key={at} height={each} scale={scale} count={staves} />
      ))}
      {bars ? (
        <span className="absolute top-0 left-0 rounded-pill bg-card/90 px-2 py-0.5 text-xs text-muted-foreground tabular-nums">
          {t('sheet.barOf', { at: bars.at, of: bars.of })}
        </span>
      ) : null}
      <p className="sr-only" role="status">
        {t('sheet.loading')}
      </p>
    </div>
  )
}
