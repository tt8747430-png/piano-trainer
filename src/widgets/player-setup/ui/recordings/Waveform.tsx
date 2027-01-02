import { clockTime } from '@/shared/lib'
import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { withSyncPoint } from '@/entities/recording'

import { THEME_ATTRIBUTE } from '@piano/tokens'
import type { RecordingWaveform } from '@/shared/api/audio'
import { handOnFocus } from '@piano/ui'
import { cn, elementsIn } from '@piano/ui/lib'
import type { SyncPoint } from '@/shared/lib/schedule'

const PX_PER_SECOND = 40
const NUDGE = 0.05
const BIG_NUDGE = 0.5
const BAR_PX = 2
const GAP_PX = 1

function drawPeaks(canvas: HTMLCanvasElement, waveform: RecordingWaveform, from: number) {
  const { clientWidth: width, clientHeight: height } = canvas
  const sharp = window.devicePixelRatio
  canvas.width = width * sharp
  canvas.height = height * sharp
  const brush = canvas.getContext('2d')
  if (!brush) return
  brush.scale(sharp, sharp)
  brush.fillStyle = getComputedStyle(canvas).color
  const each = BAR_PX + GAP_PX
  for (let x = -(from % each); x < width; x += each) {
    const second = (from + x) / PX_PER_SECOND
    const first = Math.max(0, Math.floor(second * waveform.peaksPerSecond))
    const last = Math.ceil((second + each / PX_PER_SECOND) * waveform.peaksPerSecond)
    const peak = waveform.peaks.subarray(first, last).reduce((a, b) => Math.max(a, b), 0)
    const tall = Math.max(1, peak * height * 0.9)
    brush.fillRect(x, (height - tall) / 2, BAR_PX, tall)
  }
}

export function Waveform({
  waveform,
  points,
  picked,
  time,
  playing,
  barName,
  onSeek,
  onPick,
  onPlace,
  onRemove,
}: {
  waveform: RecordingWaveform
  points: readonly SyncPoint[]
  picked: number | null
  time: number
  playing: boolean
  barName: (bar: number) => number
  onSeek: (at: number) => void
  onPick: (bar: number) => void
  onPlace: (points: readonly SyncPoint[]) => void
  onRemove: (point: SyncPoint) => void
}) {
  const { t } = useTranslation('player')
  const scroller = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const grabbed = useRef<{ readonly from: number; readonly points: readonly SyncPoint[] }>({
    from: 0,
    points,
  })

  useEffect(() => {
    const box = scroller.current
    const drawn = canvas.current
    if (!box || !drawn) return
    const draw = () => drawPeaks(drawn, waveform, box.scrollLeft)
    const sized = new ResizeObserver(draw)
    sized.observe(box)
    const painted = new MutationObserver(draw)
    painted.observe(document.documentElement, { attributeFilter: [THEME_ATTRIBUTE] })
    box.addEventListener('scroll', draw, { passive: true })
    return () => {
      sized.disconnect()
      painted.disconnect()
      box.removeEventListener('scroll', draw)
    }
  }, [waveform])

  useEffect(() => {
    const box = scroller.current
    if (!box || !playing) return
    const x = time * PX_PER_SECOND - box.scrollLeft
    if (x < 0 || x > box.clientWidth * 0.8)
      box.scrollLeft = time * PX_PER_SECOND - box.clientWidth * 0.2
  }, [time, playing])

  const within = (at: number) => Math.min(waveform.seconds, Math.max(0, at))
  const timeAt = (clientX: number) => {
    const box = scroller.current
    if (!box) return 0
    return within((clientX - box.getBoundingClientRect().left + box.scrollLeft) / PX_PER_SECOND)
  }
  const removeMarker = (point: SyncPoint) => {
    const markers = elementsIn(scroller.current, '[role=slider]', HTMLElement)
    const at = points.indexOf(point)
    const heir = markers[at + 1] ?? markers[at - 1] ?? scroller.current
    onRemove(point)
    handOnFocus(() => heir)
  }
  return (
    <div
      ref={scroller}
      tabIndex={-1}
      className="relative h-36 overflow-x-auto overscroll-x-contain rounded-control bg-card scrollbar-none"
    >
      <canvas
        ref={canvas}
        aria-hidden
        className="pointer-events-none sticky left-0 mt-9 block h-24 w-full text-muted-foreground/60"
      />
      <div
        className="absolute inset-y-0 left-0"
        style={{ width: waveform.seconds * PX_PER_SECOND }}
        onClick={(event) => onSeek(timeAt(event.clientX))}
      >
        {points.map((point) => {
          const said = barName(point.bar)
          return (
            <div
              key={point.bar}
              role="slider"
              tabIndex={0}
              aria-label={t('audio.recordings.marker', { bar: said })}
              aria-valuemin={0}
              aria-valuemax={Math.round(waveform.seconds)}
              aria-valuenow={Math.round(point.at)}
              aria-valuetext={clockTime(point.at * 1000)}
              onFocus={() => onPick(point.bar)}
              onClick={(event) => event.stopPropagation()}
              onPointerDown={(event) => {
                if (event.button !== 0) return
                event.currentTarget.setPointerCapture(event.pointerId)
                const { left, width } = event.currentTarget.getBoundingClientRect()
                grabbed.current = { from: event.clientX - left - width / 2, points }
                onPick(point.bar)
              }}
              onPointerMove={(event) => {
                if (!event.currentTarget.hasPointerCapture(event.pointerId)) return
                const { from, points: before } = grabbed.current
                onPlace(withSyncPoint(before, { ...point, at: timeAt(event.clientX - from) }))
              }}
              onKeyDown={(event) => {
                if (event.key === 'Delete' || event.key === 'Backspace') {
                  event.preventDefault()
                  return removeMarker(point)
                }
                const way = event.key === 'ArrowLeft' ? -1 : event.key === 'ArrowRight' ? 1 : 0
                if (way === 0) return
                event.preventDefault()
                const by = way * (event.shiftKey ? BIG_NUDGE : NUDGE)
                onPlace(withSyncPoint(points, { ...point, at: within(point.at + by) }))
              }}
              className="absolute inset-y-0 -ms-5.5 flex w-11 cursor-ew-resize touch-none flex-col items-center"
              style={{ left: point.at * PX_PER_SECOND }}
            >
              <span
                className={cn(
                  'mt-1 min-w-7 rounded-control px-1.5 text-center text-sm leading-7 font-semibold tabular-nums',
                  picked === point.bar ? 'chosen-look' : 'bg-muted',
                )}
              >
                {said}
              </span>
              <span
                className={cn(
                  'w-0.5 flex-1',
                  picked === point.bar ? 'bg-chosen-edge' : 'bg-foreground/40',
                )}
              />
            </div>
          )
        })}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 left-0 w-0.5 bg-destructive"
          style={{ transform: `translateX(${time * PX_PER_SECOND}px)` }}
        />
      </div>
    </div>
  )
}
