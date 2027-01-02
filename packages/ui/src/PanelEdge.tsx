import {
  use,
  useCallback,
  useLayoutEffect,
  useSyncExternalStore,
  type KeyboardEvent,
  type PointerEvent,
} from 'react'
import { useTranslation } from 'react-i18next'
import { handOnFocus } from './hand-on-focus'
import { cn } from './lib/cn'
import { dataHook } from './lib/data-hook'
import { elementIn } from './lib/elements'
import { followPointer } from './lib/follow-pointer'
import { PanelMemoryContext } from './panel-memory'
import { dragPanelSize, keepPanelSize } from './panel-size'

const EDGE_OF = dataHook('panel-edge')
const STEP = 16
const SNAP = 8

const SIDES = {
  left: { along: 'x', grows: -1, place: '-left-1 inset-y-0' },
  right: { along: 'x', grows: 1, place: '-right-1 inset-y-0' },
  top: { along: 'y', grows: -1, place: '-top-1 inset-x-0' },
  bottom: { along: 'y', grows: 1, place: '-bottom-1 inset-x-0' },
} as const

const LOOK = {
  x: 'w-2 cursor-col-resize before:-inset-x-4.5 before:inset-y-0 after:inset-x-0.75 after:inset-y-0',
  y: 'h-2 cursor-row-resize before:inset-x-0 before:-inset-y-4.5 after:inset-x-0 after:inset-y-0.75',
} as const

const ARROWS = {
  x: { ArrowLeft: -STEP, ArrowRight: STEP },
  y: { ArrowUp: -STEP, ArrowDown: STEP },
} as const satisfies Record<string, Readonly<Record<string, number>>>

interface Live {
  readonly panel: string
  readonly size: number
}

let live: Live | null = null
let held = false
const watching = new Set<() => void>()
const show = (next: Live | null) => {
  live = next
  for (const each of watching) each()
}
const watch = (changed: () => void) => {
  watching.add(changed)
  return () => {
    watching.delete(changed)
  }
}

export function PanelEdge({
  panel,
  side,
  label,
  start,
  least,
  most,
  folded = false,
  onSize,
  onFold,
}: {
  panel: string
  side: keyof typeof SIDES
  label: string
  start: number
  least: number
  most: number
  folded?: boolean
  onSize?: (size: number) => void
  onFold?: (folded: boolean) => void
}) {
  const { t } = useTranslation('common')
  const { sizeOf, remember } = use(PanelMemoryContext)
  const within = (next: number) => Math.round(Math.max(least, Math.min(most, next)))
  const size = useSyncExternalStore(watch, () =>
    live?.panel === panel ? live.size : within(sizeOf(panel) ?? start),
  )
  const dragging = useSyncExternalStore(watch, () => live?.panel === panel)
  const { along, grows, place } = SIDES[side]
  useLayoutEffect(() => {
    if (dragging) dragPanelSize(panel, size)
    else keepPanelSize(panel, size)
    onSize?.(size)
  }, [panel, size, dragging, onSize])

  const ref = useCallback(
    (edge: HTMLDivElement | null) => {
      if (!edge) return
      return () => {
        if (document.activeElement === edge)
          handOnFocus(() => elementIn(document, EDGE_OF.is(panel), HTMLElement))
      }
    },
    [panel],
  )
  const settle = (next: number) => {
    remember(panel, within(next))
    show(null)
    if (folded) onFold?.(false)
  }
  const at = (event: { clientX: number; clientY: number }) =>
    along === 'x' ? event.clientX : event.clientY
  const drag = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 || held) return
    held = true
    event.currentTarget.setPointerCapture(event.pointerId)
    const from = at(event)
    const base = folded ? 0 : size
    const gesture = new AbortController()
    let shut = folded
    let now = size
    const fold = (next: boolean) => {
      if (next !== shut) onFold?.(next)
      shut = next
    }
    const stop = (kept: boolean) => {
      held = false
      letGo()
      gesture.abort()
      if (!kept) fold(folded)
      else if (!shut && now !== size) remember(panel, now)
      show(null)
    }
    if (!folded) show({ panel, size })
    const letGo = followPointer(
      event,
      (moved) => {
        const wanted = base + grows * (at(moved) - from)
        if (onFold && wanted < least / 2) {
          now = size
          show(null)
          fold(true)
          return
        }
        if (shut && !onFold) return
        now = Math.abs(wanted - start) <= SNAP ? start : within(wanted)
        show({ panel, size: now })
        fold(false)
      },
      (end) => stop(end.type !== 'pointercancel'),
    )
    window.addEventListener(
      'keydown',
      (key) => {
        if (key.key !== 'Escape') return
        key.preventDefault()
        key.stopPropagation()
        stop(false)
      },
      { signal: gesture.signal, capture: true },
    )
  }
  const keys = (event: KeyboardEvent<HTMLDivElement>) => {
    const arrows: Readonly<Record<string, number>> = ARROWS[along]
    const by = (arrows[event.key] ?? 0) * grows
    if (event.key === 'Enter' && onFold) onFold(!folded)
    else if (event.key === 'Home') settle(least)
    else if (event.key === 'End') settle(most)
    else if (folded && by > 0) settle(size)
    else if (!folded && by !== 0) settle(size + by)
    else return
    event.preventDefault()
    event.stopPropagation()
  }
  return (
    <div
      ref={ref}
      {...EDGE_OF.on(panel)}
      role="separator"
      aria-orientation={along === 'x' ? 'vertical' : 'horizontal'}
      aria-label={label}
      aria-valuenow={folded ? 0 : size}
      aria-valuemin={folded ? 0 : least}
      aria-valuemax={most}
      title={t(folded ? 'resize.pullOut' : 'resize.tip')}
      tabIndex={0}
      data-dragging={dragging ? '' : undefined}
      onPointerDown={drag}
      onDoubleClick={() => settle(start)}
      onKeyDown={keys}
      className={cn(
        'absolute z-bar touch-none select-none print:hidden pointer-coarse:before:absolute after:absolute after:rounded-full after:bg-primary forced-colors:after:bg-[Highlight] after:opacity-0 after:transition-opacity after:duration-quick hover:after:opacity-100 focus-visible:outline-none focus-visible:after:opacity-100 data-dragging:after:opacity-100',
        place,
        LOOK[along],
      )}
    />
  )
}
