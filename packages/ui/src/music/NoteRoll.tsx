import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '../lib/cn'
import { useStepDrag } from '../lib/use-step-drag'
import { midi, PIANO, type Midi } from '@piano/music'
import { RollPlayhead } from './RollPlayhead'
import { barIndexAt, lanesOf, type Roll } from './note-roll'
import { usePitchName } from './use-pitch-name'

const BAR = 100
const LANE = 8
const LEAST_BAR_PX = { roll: 24, numbered: 44 } as const

function SplitHandle({
  split,
  top,
  lanes,
  onHold,
}: {
  split: { readonly key: Midi; readonly onChange: (key: Midi) => void }
  top: number
  lanes: number
  onHold: (held: boolean) => void
}) {
  const { t } = useTranslation('music')
  const name = usePitchName()(split.key)
  const move = (key: number) => {
    const kept = Math.min(PIANO.to, Math.max(PIANO.from + 1, key))
    if (kept !== split.key) split.onChange(midi(kept))
  }
  const drag = useStepDrag((from, up) => {
    onHold(true)
    move(from + up)
  })
  return (
    <div
      role="slider"
      tabIndex={0}
      aria-label={t('noteRoll.split')}
      aria-valuemin={PIANO.from + 1}
      aria-valuemax={PIANO.to}
      aria-valuenow={split.key}
      aria-valuetext={name}
      aria-orientation="vertical"
      onPointerDown={(event) => {
        const roll = event.currentTarget.parentElement
        if (!roll) return
        drag(event, {
          from: split.key,
          stepPx: roll.getBoundingClientRect().height / lanes,
          onEnd: () => onHold(false),
        })
      }}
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
      className="group absolute right-0 -left-14 -mt-3 flex h-6 pointer-coarse:-mt-5.5 pointer-coarse:h-11 cursor-ns-resize touch-none items-center focus-visible:outline-none"
      style={{ top: `${top * 100}%` }}
    >
      <span className="h-0.5 w-full bg-primary group-focus-visible:h-1" />
      <span className="absolute left-0 flex h-6 w-12 items-center justify-center rounded-control bg-primary text-sm font-semibold whitespace-nowrap text-primary-foreground group-focus-visible:outline-2 group-focus-visible:outline-offset-2 group-focus-visible:outline-(--focus-ring)">
        {name}
      </span>
    </div>
  )
}

interface RollPlayback {
  readonly playing: { readonly at: number; readonly fromMs: number } | null
  readonly now: () => number
  readonly onPlayFrom: (bar: number) => void
}

export function NoteRoll({
  roll,
  label,
  beats = 1,
  playback,
  kept,
  barNumber = (index) => index + 1,
  split,
  numbered = false,
  className,
}: {
  roll: Roll
  label?: string
  beats?: number
  playback?: RollPlayback
  kept?: { readonly first: number; readonly last: number } | undefined
  barNumber?: (index: number) => number
  split?: { readonly key: Midi; readonly onChange: (key: Midi) => void } | undefined
  numbered?: boolean
  className?: string
}) {
  const { t } = useTranslation('music')
  const pitchName = usePitchName()
  const { bars, notes, length, count: noteCount = notes.length } = roll
  const shown = useMemo(() => lanesOf(roll.notes, split?.key), [roll, split?.key])
  const [held, setHeld] = useState<typeof shown | null>(null)
  const lanes = {
    lowest: Math.min(shown.lowest, held?.lowest ?? shown.lowest),
    highest: Math.max(shown.highest, held?.highest ?? shown.highest),
  }
  const count = bars.length
  const width = count * BAR
  const laneCount = lanes.highest - lanes.lowest + 1
  const height = laneCount * LANE
  const x = (ms: number) => (ms / length) * width
  const laneY = (key: number) => (lanes.highest - key) * LANE
  const playing = playback?.playing ?? null
  const playingBar = playing ? bars[barIndexAt(roll, playing.fromMs)]?.number : undefined
  const barButtons = (from: RollPlayback) => (
    <ol
      className={cn('grid', !numbered && 'absolute inset-0')}
      style={{
        gridTemplateColumns: bars
          .map(({ at }, bar) => `minmax(0, ${(bars[bar + 1]?.at ?? length) - at}fr)`)
          .join(' '),
      }}
    >
      {bars.map(({ at, number }, bar) => (
        <li key={at} className="min-w-0">
          <button
            type="button"
            aria-label={t('noteRoll.playFrom', { n: barNumber(number - 1) })}
            data-kept={kept && bar >= kept.first && bar <= kept.last ? '' : undefined}
            onClick={() => from.onPlayFrom(bar)}
            className={
              numbered
                ? 'flex h-11 w-full items-center justify-center py-2 text-xs text-muted-foreground tabular-nums focus-visible:-outline-offset-3 data-kept:[&>span]:bg-tint-yellow'
                : 'block size-full rounded-control reacts focus-visible:-outline-offset-3'
            }
          >
            {numbered ? (
              <span className="flex size-full items-center justify-center rounded-control reacts">
                {barNumber(number - 1)}
              </span>
            ) : null}
          </button>
        </li>
      ))}
    </ol>
  )
  return (
    <div className="flex flex-col gap-2">
      <div
        className={cn(
          'max-w-full scroll-edges-x overflow-x-auto overscroll-x-contain scrollbar-none',
          split && '-my-3 py-3',
        )}
      >
        <div
          className={cn('flex flex-col gap-2', split && 'pl-14')}
          style={{ width: `max(100%, ${count * LEAST_BAR_PX[numbered ? 'numbered' : 'roll']}px)` }}
        >
          <div className={cn('relative', className)}>
            <svg
              role="img"
              aria-label={label ?? t('noteRoll.label', { notes: noteCount, bars: count })}
              viewBox={`0 0 ${width} ${height}`}
              preserveAspectRatio="none"
              className="block size-full"
            >
              {Array.from({ length: count * beats }, (_, beat) => {
                const bar = bars[Math.floor(beat / beats)]?.at ?? 0
                const next = bars[Math.floor(beat / beats) + 1]?.at ?? length
                const at = x(bar + ((next - bar) * (beat % beats)) / beats)
                return (
                  <line
                    key={beat}
                    x1={at}
                    x2={at}
                    y1={0}
                    y2={height}
                    vectorEffect="non-scaling-stroke"
                    className={beat % beats === 0 && beats > 1 ? 'stroke-border' : 'stroke-muted'}
                  />
                )
              })}
              {notes.map((note, index) => (
                <rect
                  key={index}
                  x={x(note.at)}
                  y={laneY(note.midi) + 1}
                  width={Math.max(2, x(note.held) - 1)}
                  height={LANE - 2}
                  className={cn(
                    note.hand === 'rh' ? 'fill-hand-rh' : 'fill-hand-lh',
                    note.faint && 'opacity-25',
                  )}
                />
              ))}
            </svg>
            {playback && !numbered ? barButtons(playback) : null}
            {playback && playing ? (
              <RollPlayhead playing={playing} length={length} now={playback.now} />
            ) : null}
            {split ? (
              <SplitHandle
                split={split}
                top={(laneY(split.key) + LANE) / height}
                lanes={laneCount}
                onHold={(on) => setHeld((was) => (on ? (was ?? shown) : null))}
              />
            ) : null}
          </div>
          {playback && numbered ? barButtons(playback) : null}
        </div>
      </div>
      {split ? (
        <p className="text-sm text-muted-foreground">
          {t('noteRoll.splitAt', { key: pitchName(split.key) })}
        </p>
      ) : null}
      {numbered ? (
        <p role="status" className="text-sm/tight text-muted-foreground tabular-nums">
          {playingBar === undefined
            ? t('noteRoll.notes', { count: noteCount })
            : t('noteRoll.playingFrom', { n: barNumber(playingBar - 1) })}
        </p>
      ) : null}
    </div>
  )
}
