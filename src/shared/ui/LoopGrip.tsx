import { useEffect, useRef, type CSSProperties } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/shared/lib'
import { barNumber } from '@/shared/lib/music'

const STEPS: Readonly<Record<string, number>> = {
  ArrowLeft: -1,
  ArrowDown: -1,
  ArrowRight: 1,
  ArrowUp: 1,
}

/**
 * One end of the loop (ADR 0096, R37; the boards' PLAYHEAD grips), the same on every view: a rust bar
 * 4 wide down the loop's edge, its 44 reach running into the loop (never past the page's margin). A
 * slider between `min` and `max`, dragged (the view says which bar is under the pointer,
 * `barAt`) or moved by the arrow keys, Home and End, saying bars as the piece numbers them. On a view
 * that is a picture (`pointerOnly`), it is out of the tab order and hidden from a screen reader: the
 * views with bars are the way through.
 */
export function LoopGrip({
  end,
  bar,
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
  /** The loop's bar at this end, from 0. */
  bar: number
  /** Whether the piece opens on a pickup: the bar said as a musician numbers it (`barNumber`). */
  pickup: boolean
  min: number
  max: number
  /** The bar under a point on the screen, or none; `grip` is this grip, placed in the view. */
  barAt: (x: number, y: number, grip: HTMLElement) => number | null
  onMove: (bar: number) => void
  /** Where it stands: `left` the loop's edge. */
  style: CSSProperties
  pointerOnly?: boolean
  className?: string
}) {
  const { t } = useTranslation('music')
  const move = (to: number) => {
    const next = Math.min(max, Math.max(min, to))
    if (next !== bar) onMove(next)
  }
  // The latest move, for a drag the window follows: the grip may move to another line of the score
  // (and this element leave) while the finger is still down.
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
      aria-valuetext={pointerOnly ? undefined : t('sheet.bar', { n: barNumber(bar, pickup) })}
      data-grip={end}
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
          // The click a drag ends with lands on whatever is under the finger: it is the drag's, not a tap.
          window.addEventListener('click', (click) => click.stopPropagation(), {
            capture: true,
            once: true,
          })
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
        'absolute z-30 w-11 cursor-ew-resize touch-none rounded-control outline-none',
        // Its reach into the loop: 8 outside the edge and 36 in, the bar centred on the edge.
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
