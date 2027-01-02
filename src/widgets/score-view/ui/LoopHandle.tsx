import type { CSSProperties } from 'react'
import { useTranslation } from 'react-i18next'
import { cn, followDrag, GRIP_HOOK, swallowClick, useLatestCallback } from '@piano/ui/lib'
import { shownBarNumber, type BarMarks } from '@piano/music'
import { useBarName } from '@/shared/i18n'
import { ownSheet } from '../model/own-sheet'

const STEPS: Readonly<Record<string, number>> = {
  ArrowLeft: -1,
  ArrowDown: -1,
  ArrowRight: 1,
  ArrowUp: 1,
}

export function LoopHandle({
  end,
  bar,
  bars,
  pickup,
  min,
  max,
  barAt,
  onMove,
  style,
  pointerOnly = false,
}: {
  end: 'start' | 'end'
  bar: number
  bars: readonly BarMarks[]
  pickup: boolean
  min: number
  max: number
  barAt: (x: number, y: number, sheet: HTMLElement | null) => number | null
  onMove: (bar: number) => void
  style: CSSProperties
  pointerOnly?: boolean
}) {
  const { t } = useTranslation('music')
  const barName = useBarName()
  const moveNow = useLatestCallback(onMove)
  const within = (to: number) => Math.min(max, Math.max(min, to))
  return (
    <div
      role={pointerOnly ? undefined : 'slider'}
      tabIndex={pointerOnly ? -1 : 0}
      aria-hidden={pointerOnly || undefined}
      aria-label={
        pointerOnly ? undefined : t(end === 'start' ? 'sheet.loopStart' : 'sheet.loopEnd')
      }
      aria-valuemin={pointerOnly ? undefined : min + 1}
      aria-valuemax={pointerOnly ? undefined : max + 1}
      aria-valuenow={pointerOnly ? undefined : bar + 1}
      aria-valuetext={pointerOnly ? undefined : barName(shownBarNumber(bars, bar, pickup), '')}
      {...GRIP_HOOK.on(end)}
      onKeyDown={(event) => {
        const step = STEPS[event.key]
        const to =
          event.key === 'Home'
            ? min
            : event.key === 'End'
              ? max
              : step === undefined
                ? null
                : bar + step
        if (to === null) return
        event.preventDefault()
        if (within(to) !== bar) onMove(within(to))
      }}
      onPointerDown={(event) => {
        event.stopPropagation()
        event.preventDefault()
        const sheet = ownSheet(event.currentTarget)
        let at = bar
        followDrag(
          event,
          (moved) => {
            const under = barAt(moved.clientX, moved.clientY, sheet)
            if (under === null || within(under) === at) return
            at = within(under)
            moveNow(at)
          },
          swallowClick,
        )
      }}
      onClick={(event) => event.stopPropagation()}
      className={cn(
        'absolute z-score-target w-4 -translate-x-2 cursor-ew-resize touch-none rounded-control pointer-coarse:w-11',
        end === 'end' && 'pointer-coarse:-translate-x-9',
      )}
      style={style}
    >
      <span
        aria-hidden
        className={cn(
          'absolute inset-y-0 left-1.5 w-1 rounded-full bg-loop',
          end === 'end' && 'pointer-coarse:left-8.5',
        )}
      />
    </div>
  )
}
