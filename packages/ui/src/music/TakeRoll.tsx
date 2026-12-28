import { useMemo, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '../lib/cn'
import {
  printedBarNumber,
  MIDDLE_C,
  midi,
  PIANO,
  TICKS_PER_BEAT,
  type Hand,
  type Midi,
} from '@piano/music'
import { RollPlayhead } from './RollPlayhead'
import { barIndexAt, rollOf, type RolledTake } from './take-roll'
import { usePitchName } from './use-pitch-name'

export interface HandedNote {
  readonly midi: Midi
  readonly startTick: number
  readonly durationTicks: number
  readonly hand: Hand
}

const BAR = 100
const LANE = 8
const LEAST_BAR_PX = { roll: 24, numbered: 44 } as const

function SplitHandle({
  split,
  top,
  keyAt,
}: {
  split: { readonly key: Midi; readonly onChange: (key: Midi) => void }
  top: number
  keyAt: (share: number) => Midi
}) {
  const { t } = useTranslation('editor')
  const dragging = useRef(false)
  const name = usePitchName()(split.key)
  const move = (key: number) => {
    const kept = Math.min(PIANO.to, Math.max(PIANO.from + 1, key))
    if (kept !== split.key) split.onChange(midi(kept))
  }
  return (
    <div
      role="slider"
      tabIndex={0}
      aria-label={t('review.split')}
      aria-valuemin={PIANO.from + 1}
      aria-valuemax={PIANO.to}
      aria-valuenow={split.key}
      aria-valuetext={name}
      aria-orientation="vertical"
      onPointerDown={(event) => {
        dragging.current = true
        event.currentTarget.setPointerCapture(event.pointerId)
      }}
      onPointerMove={(event) => {
        if (!dragging.current) return
        const box = event.currentTarget.parentElement?.getBoundingClientRect()
        if (box && box.height > 0) move(keyAt((event.clientY - box.top) / box.height))
      }}
      onPointerUp={() => (dragging.current = false)}
      onPointerCancel={() => (dragging.current = false)}
      onKeyDown={(event) => {
        const octave = event.shiftKey ? 12 : 1
        const to: Partial<Record<string, number>> = {
          ArrowUp: split.key + octave,
          ArrowDown: split.key - octave,
          PageUp: split.key + 12,
          PageDown: split.key - 12,
          Home: PIANO.from + 1,
          End: PIANO.to,
        }
        const next = to[event.key]
        if (next === undefined) return
        event.preventDefault()
        move(next)
      }}
      className="group absolute inset-x-0 z-10 -mt-3 flex h-6 pointer-coarse:-mt-5.5 pointer-coarse:h-11 cursor-ns-resize touch-none items-center focus-visible:outline-none"
      style={{ top: `${top * 100}%` }}
    >
      <span className="h-0.5 w-full bg-destructive group-focus-visible:h-1" />
      <span className="absolute left-2 flex h-6 items-center rounded-control bg-destructive px-2 text-sm font-semibold whitespace-nowrap text-destructive-foreground group-focus-visible:outline-2 group-focus-visible:outline-offset-2 group-focus-visible:outline-(--focus-ring)">
        {t('review.splitAt', { key: name })}
      </span>
    </div>
  )
}

export function TakeRoll({
  take,
  pickup,
  kept,
  playing,
  now,
  onPlayFrom,
  quantised,
  played = true,
  split,
  bars = false,
  className,
}: {
  take: RolledTake
  pickup: boolean
  kept?: { readonly first: number; readonly last: number } | undefined
  playing: { readonly at: number; readonly fromMs: number } | null
  now: () => number
  onPlayFrom: (bar: number) => void
  quantised?: readonly HandedNote[] | undefined
  played?: boolean
  split?: { readonly key: Midi; readonly onChange: (key: Midi) => void } | undefined
  bars?: boolean
  className?: string
}) {
  const { t } = useTranslation('editor')
  const roll = useMemo(() => rollOf(take), [take])
  const count = roll.bars.length
  const width = count * BAR
  const lanes = useMemo(() => {
    if (!split) return roll.lanes
    const top = Math.max(roll.lanes[0] ?? split.key, split.key)
    const bottom = Math.min(roll.lanes.at(-1) ?? split.key, split.key - 1)
    return Array.from({ length: top - bottom + 1 }, (_, i) => midi(top - i))
  }, [roll.lanes, split])
  const height = lanes.length * LANE
  const highest = lanes[0] ?? 0
  const splitKey = split?.key ?? MIDDLE_C
  const msOf = (ticks: number) => (ticks / TICKS_PER_BEAT) * (60_000 / take.tempo)
  const x = (ms: number) => (ms / roll.length) * width
  const laneY = (key: number) => (highest - key) * LANE
  const paint = (hand: Hand) => (hand === 'rh' ? 'fill-hand-rh' : 'fill-hand-lh')
  const playedHand = (key: Midi, at: number): Hand =>
    quantised
      ?.filter((note) => note.midi === key)
      .reduce<HandedNote | undefined>(
        (best, note) =>
          !best || Math.abs(msOf(note.startTick) - at) < Math.abs(msOf(best.startTick) - at)
            ? note
            : best,
        undefined,
      )?.hand ?? (key >= splitKey ? 'rh' : 'lh')
  const isKept = (bar: number) => !kept || (bar >= kept.first && bar <= kept.last)
  const playingAt = playing ? roll.bars[barIndexAt(roll, playing.fromMs)]?.number : undefined
  const said = (number: number) => printedBarNumber([], number - 1, pickup)
  const playingBar = playingAt === undefined ? null : said(playingAt)
  return (
    <div className={cn('flex flex-col gap-2 card', bars ? 'p-3' : 'px-3 py-2')}>
      <div className="max-w-full overflow-x-auto overscroll-x-contain scrollbar-none">
        <div
          className="flex flex-col gap-2"
          style={{ width: `max(100%, ${count * LEAST_BAR_PX[bars ? 'numbered' : 'roll']}px)` }}
        >
          <div className={cn('relative', className)}>
            <svg
              role="img"
              aria-label={t('roll.label', { notes: take.notes.length, bars: count })}
              viewBox={`0 0 ${width} ${height}`}
              preserveAspectRatio="none"
              className="block size-full"
            >
              {roll.bars.map(({ at }) => (
                <line
                  key={at}
                  x1={x(at)}
                  x2={x(at)}
                  y1={0}
                  y2={height}
                  vectorEffect="non-scaling-stroke"
                  className="stroke-muted"
                />
              ))}
              {played
                ? roll.notes.map((note) => (
                    <rect
                      key={`${note.midi} ${note.at}`}
                      data-played=""
                      x={x(note.at)}
                      y={laneY(note.midi) + 1}
                      width={Math.max(2, x(note.held) - 1)}
                      height={LANE - 2}
                      className={cn(
                        paint(playedHand(note.midi, note.at)),
                        quantised && 'opacity-25',
                      )}
                    />
                  ))
                : null}
              {quantised?.map((note) => (
                <rect
                  key={`q ${note.midi} ${note.startTick}`}
                  data-quantised=""
                  x={x(msOf(note.startTick))}
                  y={laneY(note.midi) + 1}
                  width={Math.max(2, x(msOf(note.durationTicks)) - 1)}
                  height={LANE - 2}
                  className={paint(note.hand)}
                />
              ))}
            </svg>
            {bars ? null : (
              <ol
                className="absolute inset-0 grid"
                style={{ gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))` }}
              >
                {roll.bars.map(({ at, number }, bar) => (
                  <li key={at} className="min-w-0">
                    <button
                      type="button"
                      aria-label={t('roll.playFrom', { n: said(number) })}
                      onClick={() => onPlayFrom(bar)}
                      className="block size-full rounded-control transition-colors duration-quick ease-out hover:bg-foreground/5 hover:duration-0 focus-visible:-outline-offset-3"
                    />
                  </li>
                ))}
              </ol>
            )}
            {playing ? <RollPlayhead playing={playing} length={roll.length} now={now} /> : null}
            {split ? (
              <SplitHandle
                split={split}
                top={(laneY(split.key) + LANE) / height}
                keyAt={(share) => midi(Math.round(highest - (share * height) / LANE + 1))}
              />
            ) : null}
          </div>
          {bars ? (
            <ol
              className="grid"
              style={{ gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))` }}
            >
              {roll.bars.map(({ at, number }, bar) => (
                <li key={at} className="min-w-0">
                  <button
                    type="button"
                    aria-label={t('roll.playFrom', { n: said(number) })}
                    data-kept={kept && isKept(bar) ? '' : undefined}
                    onClick={() => onPlayFrom(bar)}
                    className="flex h-11 w-full items-center justify-center py-2 text-xs text-muted-foreground tabular-nums focus-visible:-outline-offset-3 data-kept:[&>span]:bg-tint-yellow"
                  >
                    <span className="flex size-full items-center justify-center rounded-control transition-colors duration-quick hover:duration-0 ease-out hover:bg-muted">
                      {said(number)}
                    </span>
                  </button>
                </li>
              ))}
            </ol>
          ) : null}
        </div>
      </div>
      {bars ? (
        <p role="status" className="text-sm/4 text-muted-foreground tabular-nums">
          {playingBar === null
            ? t('roll.notes', { count: take.notes.length })
            : t('roll.playingFrom', { n: playingBar })}
        </p>
      ) : null}
    </div>
  )
}
