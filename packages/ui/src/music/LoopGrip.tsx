import { useEffect, useRef, type CSSProperties } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '../lib/cn'
import { GRIP_HOOK } from '../lib/dom-hooks'
import { swallowClick } from '../lib/pointer-drag'
import { printedBarNumber, type BarMarks } from '@piano/music'

const STEPS: Readonly<Record<string, number>> = {
  ArrowLeft: -1,
  ArrowDown: -1,
  ArrowRight: 1,
  ArrowUp: 1,
}

export function LoopGrip({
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
  className,
}: {
  end: 'start' | 'end'
  bar: number
  bars: readonly BarMarks[]
  pickup: boolean
  min: number
  max: number
  barAt: (x: number, y: number, grip: HTMLElement) => number | null
  onMove: (bar: number) => void
  style: CSSProperties
  pointerOnly?: boolean
  className?: string
}) {
  const { t } = useTranslation('music')
  const move = (to: number) => {
    const next = Math.min(max, Math.max(min, to))
    if (next !== bar) onMove(next)
  }
  const moveRef = useRef(move)
  useEffect(() => {
    moveRef.current = move
  })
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
      aria-valuetext={
        pointerOnly ? undefined : t('sheet.bar', { n: printedBarNumber(bars, bar, pickup) })
      }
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
        move(to)
      }}
      onPointerDown={(event) => {
        event.stopPropagation()
        event.preventDefault()
        const grip = event.currentTarget
        const id = event.pointerId
        const follow = (moved: PointerEvent) => {
          if (moved.pointerId !== id) return
          const under = barAt(moved.clientX, moved.clientY, grip)
          if (under !== null) moveRef.current(under)
        }
        const stop = (ended: PointerEvent) => {
          if (ended.pointerId !== id) return
          if (ended.type !== 'pointercancel') swallowClick()
          window.removeEventListener('pointermove', follow)
          window.removeEventListener('pointerup', stop)
          window.removeEventListener('pointercancel', stop)
        }
        window.addEventListener('pointermove', follow)
        window.addEventListener('pointerup', stop)
        window.addEventListener('pointercancel', stop)
      }}
      onClick={(event) => event.stopPropagation()}
      className={cn(
        'absolute z-30 w-11 cursor-ew-resize touch-none rounded-control',
        end === 'start' ? '-translate-x-2' : '-translate-x-9',
        className,
      )}
      style={style}
    >
      <span
        aria-hidden
        className={cn(
          'absolute inset-y-0 w-1 rounded-pill bg-bar-on',
          end === 'start' ? 'left-1.5' : 'left-8.5',
        )}
      />
    </div>
  )
}
