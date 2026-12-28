import {
  use,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type FocusEvent,
  type PointerEvent,
  type ReactNode,
} from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '../lib/cn'
import { elementsIn } from '../lib/elements'
import { GRIP_HOOK, SLOT_HOOK } from '../lib/dom-hooks'
import { REDUCED_MOTION } from '../lib/use-media-query'
import {
  type CanvasView,
  fitPage,
  fitWidth,
  glideAfter,
  GLIDE_REST_MS,
  panBy,
  reveal,
  zoomAt,
  zoomEnds,
  zoomStop,
} from '../lib/pan-zoom'
import { swallowClick } from '../lib/pointer-drag'
import { useElementSize } from '../lib/use-element-size'
import { useLatestCallback } from '../lib/use-latest-callback'
import { useShortcuts } from '../lib/shortcuts/use-shortcuts'
import { PinContext, RevealContext, type Revealed, ShiftContext } from './canvas-reveal'
import { PageTurn } from './PageTurn'
import { ScoreCornerTools } from './ScoreCornerTools'
import { CanvasHand, CanvasScale, CanvasZoomHost } from './canvas-zoom'
import { SheetToolsContext } from './sheet-tools'
import { CHOOSE_AT_HOOK } from '../lib/dom-hooks'

const RING_REACH = 5
const DRAG_START = 6
const WHEEL_ZOOM = Math.log(2) / 6 / 100
const SETTLE_MS = 160
const FLICK_MS = 80
const FLICK_LEAST = 0.15

function keepsFinger(target: Element, canvas: Element): boolean {
  if (target === canvas) return false
  if (getComputedStyle(target).touchAction === 'none') return true
  return target.parentElement !== null && keepsFinger(target.parentElement, canvas)
}

function tallestLine(pages: HTMLElement | null): number | undefined {
  let tallest = 0
  for (const line of elementsIn(pages, SLOT_HOOK.is('sheet-system'), HTMLElement))
    tallest = Math.max(tallest, line.offsetHeight)
  return tallest > 0 ? tallest : undefined
}

const pinAt = (strip: HTMLElement, { x, zoom }: CanvasView) =>
  strip.style.setProperty('--canvas-left', String(-x / zoom))

export function PageCanvas({
  column,
  covered,
  leastZoom,
  children,
}: {
  column?: number | undefined
  leastZoom?: number | undefined
  covered?: { readonly right?: number; readonly bottom?: number } | undefined
  children: ReactNode
}) {
  const { t } = useTranslation('music')
  const viewport = useRef<HTMLDivElement>(null)
  const content = useRef<HTMLDivElement>(null)
  const screen = useElementSize(viewport)
  const sheet = useElementSize(content)
  const right = covered?.right ?? 0
  const bottom = covered?.bottom ?? 0
  const view = useRef<CanvasView>({ x: 0, y: 0, zoom: 1 })
  const [zoom, setZoom] = useState(1)
  const [fitted, setFitted] = useState(1)
  const moved = useRef(false)
  const tools = use(SheetToolsContext)
  const host = use(CanvasZoomHost)

  const settle = useRef(0)
  useEffect(() => () => window.clearTimeout(settle.current), [])
  const pinned = useRef(new Set<HTMLElement>())
  const pin = useCallback((strip: HTMLElement) => {
    pinned.current.add(strip)
    pinAt(strip, view.current)
    return () => void pinned.current.delete(strip)
  }, [])
  const place = useCallback((next: CanvasView) => {
    view.current = next
    const element = content.current
    if (element) {
      element.style.transform = `translate(${next.x}px, ${next.y}px) scale(${next.zoom})`
      for (const strip of pinned.current) pinAt(strip, next)
      element.style.willChange = 'transform'
      window.clearTimeout(settle.current)
      settle.current = window.setTimeout(() => {
        element.style.willChange = ''
      }, SETTLE_MS)
    }
    setZoom(next.zoom)
  }, [])
  const gliding = useRef(0)
  const stopGlide = useCallback((): boolean => {
    const was = gliding.current !== 0
    cancelAnimationFrame(gliding.current)
    gliding.current = 0
    return was
  }, [])
  useEffect(() => () => void stopGlide(), [stopGlide])
  const show = useCallback(
    (next: CanvasView) => {
      stopGlide()
      place(next)
    },
    [place, stopGlide],
  )
  const panned = useLatestCallback((from: CanvasView, dx: number, dy: number) => {
    const { offsetWidth: width = 0, offsetHeight: height = 0 } = content.current ?? {}
    const across = column ?? width
    return panBy(
      from,
      dx,
      dy,
      { left: (width - across) / 2, width: across, height },
      { width: screen.width - right, height: screen.height - bottom },
    )
  })

  const bring = useCallback(
    (target: Revealed) => {
      const pages = content.current
      if (!pages) return
      const box = target instanceof Element ? target.getBoundingClientRect() : target
      const origin = pages.getBoundingClientRect()
      const { zoom: at } = view.current
      show(
        reveal(
          view.current,
          {
            top: (box.top - origin.top) / at,
            bottom: (box.bottom - origin.top) / at,
            left: (box.left - origin.left) / at,
            right: (box.right - origin.left) / at,
          },
          { width: screen.width - right, height: screen.height - bottom },
        ),
      )
    },
    [show, screen.width, screen.height, right, bottom],
  )
  const shift = useCallback(
    (down: number) => {
      moved.current = true
      show({ ...view.current, y: view.current.y + down })
    },
    [show],
  )
  const revealed = useRef<Element | null>(null)
  const turnTo = useCallback(
    (line: HTMLElement, by: number) => {
      revealed.current = line
      show({ ...view.current, y: view.current.y - by })
    },
    [show],
  )
  const revealElement = useCallback(
    (target: Revealed) => {
      if (target instanceof Element) revealed.current = target
      bring(target)
    },
    [bring],
  )

  const fit = useCallback(() => {
    if (screen.width <= 0 || sheet.width <= 0) return
    const whole = fitWidth(sheet, column, screen, { right, line: tallestLine(content.current) })
    setFitted(whole.zoom)
    const next = { ...whole, zoom: Math.max(leastZoom ?? 0, whole.zoom) }
    const held = revealed.current?.isConnected ? revealed.current : null
    const { x, zoom: was } = view.current
    show(held && column === undefined ? { ...next, x: (x * next.zoom) / was } : next)
    const line = held ?? content.current?.querySelector(SLOT_HOOK.is('sheet-system'))
    if (line) bring(line)
  }, [show, sheet, column, screen, right, bring, leastZoom])

  useLayoutEffect(() => {
    moved.current = false
  }, [leastZoom])
  useLayoutEffect(() => {
    if (!moved.current) fit()
  }, [fit])

  const zoomBy = (factor: number) => {
    moved.current = true
    show(
      zoomAt(view.current, view.current.zoom * factor, {
        x: screen.width / 2,
        y: screen.height / 2,
      }),
    )
  }

  const ratio = zoom / fitted
  const { least, most } = zoomEnds(ratio)
  const zoomStep = useLatestCallback((direction: 1 | -1) =>
    zoomBy((zoomStop(view.current.zoom / fitted, direction) * fitted) / view.current.zoom),
  )
  const toRatio = useLatestCallback((next: number) => zoomBy((next * fitted) / view.current.zoom))
  const toFitWidth = useLatestCallback(() => {
    moved.current = false
    fit()
  })
  const toFitPage = useLatestCallback(() => {
    const pages = content.current
    const box = viewport.current?.getBoundingClientRect()
    if (!pages || !box) return
    const middle = box.top + box.height / 2
    const nearest = [
      ...elementsIn(pages, SLOT_HOOK.is('sheet-page'), HTMLElement),
    ].reduce<HTMLElement | null>((best, page) => {
      const distance = (each: HTMLElement) => {
        const at = each.getBoundingClientRect()
        return Math.abs(at.top + at.height / 2 - middle)
      }
      return best === null || distance(page) < distance(best) ? page : best
    }, null)
    if (!nearest) return
    moved.current = true
    const origin = pages.getBoundingClientRect()
    const at = nearest.getBoundingClientRect()
    const { zoom: scale } = view.current
    show(
      fitPage(
        {
          left: (at.left - origin.left) / scale,
          top: (at.top - origin.top) / scale,
          width: at.width / scale,
          height: at.height / scale,
        },
        screen,
        right,
      ),
    )
  })
  useShortcuts(
    t('sheet.canvas.keys'),
    [
      {
        label: t('sheet.canvas.zoomIn'),
        combo: { code: 'Equal', mod: true },
        repeat: true,
        run: () => (most ? undefined : zoomStep(1)),
      },
      {
        label: t('sheet.canvas.zoomOut'),
        combo: { code: 'Minus', mod: true },
        repeat: true,
        run: () => (least ? undefined : zoomStep(-1)),
      },
      { label: t('sheet.canvas.fitWidth'), combo: { code: 'Digit0', mod: true }, run: toFitWidth },
    ],
    { scope: 'view' },
  )
  useEffect(() => {
    host?.({
      percent: Math.round(ratio * 100),
      least,
      most,
      zoomIn: () => zoomStep(1),
      zoomOut: () => zoomStep(-1),
      fitWidth: toFitWidth,
      fitPage: toFitPage,
      to: toRatio,
    })
  }, [host, ratio, least, most, zoomStep, toFitWidth, toFitPage, toRatio])
  useEffect(() => (host ? () => host(null) : undefined), [host])
  useEffect(() => {
    const element = viewport.current
    if (!element) return
    const onWheel = (event: WheelEvent) => {
      event.preventDefault()
      moved.current = true
      const box = element.getBoundingClientRect()
      show(
        event.ctrlKey || event.metaKey
          ? zoomAt(view.current, view.current.zoom * Math.exp(-event.deltaY * WHEEL_ZOOM), {
              x: event.clientX - box.left,
              y: event.clientY - box.top,
            })
          : panned(view.current, -event.deltaX, -event.deltaY),
      )
    }
    element.addEventListener('wheel', onWheel, { passive: false })
    return () => element.removeEventListener('wheel', onWheel)
  }, [show, panned])

  const pointers = useRef(new Map<number, { x: number; y: number }>())
  const dragging = useRef(false)
  const hand = use(CanvasHand)
  const touches = useRef(new Map<number, { x: number; y: number; on: EventTarget }>())
  const onSecondFinger = (event: PointerEvent<HTMLDivElement>): boolean => {
    if (event.pointerType !== 'touch') return false
    if (event.isPrimary) touches.current.clear()
    const [first] = touches.current
    touches.current.set(event.pointerId, {
      x: event.clientX,
      y: event.clientY,
      on: event.target,
    })
    if (!first || touches.current.size !== 2) return false
    const [id, { x, y, on }] = first
    event.stopPropagation()
    on.dispatchEvent(
      new window.PointerEvent('pointercancel', {
        pointerId: id,
        pointerType: 'touch',
        isPrimary: true,
        bubbles: true,
      }),
    )
    touches.current.set(id, { x, y, on })
    pointers.current.clear()
    pointers.current.set(id, { x, y })
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY })
    return true
  }
  const path = useRef<{ x: number; y: number; at: number }[]>([])
  const caught = useRef(false)
  const glide = () => {
    const now = performance.now()
    const recent = path.current.filter(({ at }) => now - at <= FLICK_MS)
    path.current = []
    const [first] = recent
    const last = recent.at(-1)
    if (!first || !last || last.at === first.at) return
    if (window.matchMedia(REDUCED_MOTION).matches) return
    const x = (last.x - first.x) / (last.at - first.at)
    const y = (last.y - first.y) / (last.at - first.at)
    if (Math.hypot(x, y) < FLICK_LEAST) return
    const from = view.current
    const step = () => {
      const ms = performance.now() - now
      const next = panned(from, glideAfter(x, ms), glideAfter(y, ms))
      place(next)
      gliding.current = ms < GLIDE_REST_MS ? requestAnimationFrame(step) : 0
    }
    gliding.current = requestAnimationFrame(step)
  }
  const onHandDown = (event: PointerEvent<HTMLDivElement>) => {
    path.current = []
    caught.current = stopGlide()
    if (onSecondFinger(event)) return
    const pressed = event.target
    if (event.pointerType === 'touch' && !hand && !caught.current) {
      if (!(pressed instanceof Element) || !event.currentTarget.contains(pressed)) return
      if (keepsFinger(pressed, event.currentTarget)) pointers.current.delete(event.pointerId)
      else if (!pressed.closest(SLOT_HOOK.is('sheet-pill')))
        pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY })
      return
    }
    if (!(hand || caught.current) || event.button !== 0) return
    const target = event.target
    if (target instanceof Element && target.closest(SLOT_HOOK.is('sheet-pill'))) return
    event.stopPropagation()
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY })
  }
  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    const target = event.target
    if (event.pointerType === 'touch' || !(target instanceof Element)) return
    if (target.closest(SLOT_HOOK.is('sheet-pill'))) return
    if (event.button !== 0 || target.closest(GRIP_HOOK.any)) return
    if (event.pointerType === 'mouse' && target.closest(CHOOSE_AT_HOOK.any)) return
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY })
  }
  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const finger = touches.current.get(event.pointerId)
    if (finger)
      touches.current.set(event.pointerId, { ...finger, x: event.clientX, y: event.clientY })
    const last = pointers.current.get(event.pointerId)
    if (!last || event.defaultPrevented) return
    if (event.pointerType === 'mouse' && event.buttons === 0) {
      pointers.current.delete(event.pointerId)
      return
    }
    const now = { x: event.clientX, y: event.clientY }
    const [first, second] = [...pointers.current.entries()]
    if (first && second) {
      const [[a, at], [, bt]] = [first, second]
      const other = event.pointerId === a ? bt : at
      const before = Math.hypot(last.x - other.x, last.y - other.y)
      const after = Math.hypot(now.x - other.x, now.y - other.y)
      const box = event.currentTarget.getBoundingClientRect()
      const middle = { x: (now.x + other.x) / 2 - box.left, y: (now.y + other.y) / 2 - box.top }
      const zoomed = zoomAt(view.current, view.current.zoom * (after / Math.max(before, 1)), middle)
      show(panned(zoomed, (now.x - last.x) / 2, (now.y - last.y) / 2))
      path.current = []
      dragging.current = true
      moved.current = true
    } else {
      if (!dragging.current && Math.hypot(now.x - last.x, now.y - last.y) < DRAG_START) return
      if (!dragging.current) event.currentTarget.setPointerCapture(event.pointerId)
      dragging.current = true
      moved.current = true
      show(panned(view.current, now.x - last.x, now.y - last.y))
      if (event.pointerType === 'touch') path.current.push({ ...now, at: performance.now() })
    }
    pointers.current.set(event.pointerId, now)
  }
  const onFocus = (event: FocusEvent<HTMLDivElement>) => {
    const target = event.target
    if (target === event.currentTarget || !target.matches(':focus-visible')) return
    const box = target.getBoundingClientRect()
    bring({
      top: box.top - RING_REACH,
      bottom: box.bottom + RING_REACH,
      left: box.left - RING_REACH,
      right: box.right + RING_REACH,
    })
  }
  const onPointerUp = (event: PointerEvent<HTMLDivElement>) => {
    touches.current.delete(event.pointerId)
    if (
      (hand || caught.current) &&
      pointers.current.has(event.pointerId) &&
      event.type !== 'pointercancel'
    )
      swallowClick()
    pointers.current.delete(event.pointerId)
    if (pointers.current.size > 0 || !dragging.current) return
    if (event.type !== 'pointercancel') {
      swallowClick()
      glide()
    }
    dragging.current = false
  }

  return (
    <div
      ref={viewport}
      role="region"
      aria-label={t('sheet.canvas.label')}
      {...SLOT_HOOK.on('page-canvas')}
      className={cn(
        'relative h-full min-h-0 cursor-grab touch-none overflow-clip bg-muted/50 select-none active:cursor-grabbing',
        hand && '[&_*]:cursor-grab active:[&_*]:cursor-grabbing',
      )}
      onPointerDownCapture={onHandDown}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onFocus={onFocus}
    >
      <PageTurn view={viewport} move={turnTo}>
        <div ref={content} className="absolute top-0 left-0 w-max origin-top-left">
          <RevealContext value={revealElement}>
            <ShiftContext value={shift}>
              <PinContext value={pin}>
                <CanvasScale value={zoom}>{children}</CanvasScale>
              </PinContext>
            </ShiftContext>
          </RevealContext>
        </div>
      </PageTurn>
      {tools ? <ScoreCornerTools covered={covered}>{tools}</ScoreCornerTools> : null}
    </div>
  )
}
