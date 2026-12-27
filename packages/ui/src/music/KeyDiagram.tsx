import { useId } from 'react'
import { cn } from '../lib/cn'
import { keyboardLayout } from '../lib/keyboard-layout'
import type { KeyRange, Midi } from '@piano/music'
import { MIDI_HOOK } from '../dom-hooks'

const WHITE = 15
const HEIGHT = 72
const FRAME = 2
const CORNER = 6
const BLACK = { width: WHITE * 0.6, height: HEIGHT * 0.6 } as const
const DOT = { white: WHITE * 0.25, black: WHITE * 0.21 } as const
const LIFT = { white: HEIGHT * 0.09, black: HEIGHT * 0.07 } as const
const RING = 1.5

type Mark = 'dot' | 'ring'

export function KeyDiagram({
  keys,
  range,
  label,
  ring,
  muted = false,
  className,
}: {
  keys: readonly Midi[]
  range: KeyRange
  label: string
  ring?: Midi | undefined
  muted?: boolean
  className?: string
}) {
  const clip = useId()
  const { keys: laid, whites } = keyboardLayout(range)
  const inner = whites * WHITE
  const width = inner + 2 * FRAME
  const held = new Set(keys)
  const markOf = (key: Midi): Mark | null => (!held.has(key) ? null : key === ring ? 'ring' : 'dot')
  const placed = laid.map((key) => {
    const middle = FRAME + ((key.left + key.width / 2) / 100) * inner
    return { midi: key.midi, black: key.black, middle, mark: markOf(key.midi) }
  })
  return (
    <svg
      role="img"
      aria-label={label}
      viewBox={`0 0 ${width} ${HEIGHT}`}
      data-muted={muted ? '' : undefined}
      className={cn('block h-auto w-full data-muted:opacity-[0.38]', className)}
    >
      <defs>
        <clipPath id={clip}>
          <rect width={width} height={HEIGHT} rx={CORNER} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clip})`}>
        <rect width={width} height={HEIGHT} className="fill-key-white" />
        {Array.from({ length: whites - 1 }, (_, i) => (
          <line
            key={i}
            x1={FRAME + (i + 1) * WHITE}
            x2={FRAME + (i + 1) * WHITE}
            y1={0}
            y2={HEIGHT}
            strokeWidth={1}
            vectorEffect="non-scaling-stroke"
            className="stroke-key-black"
          />
        ))}
        {placed
          .filter((key) => key.black)
          .map((key) => (
            <rect
              key={key.midi}
              {...MIDI_HOOK.on(key.midi)}
              x={key.middle - BLACK.width / 2}
              y={0}
              width={BLACK.width}
              height={BLACK.height}
              className="fill-key-black"
            />
          ))}
        {placed.map(({ midi, black, middle, mark }) => {
          if (!mark) return null
          const colour = black ? 'black' : 'white'
          const radius = DOT[colour]
          const foot = black ? BLACK.height : HEIGHT - FRAME
          return (
            <circle
              key={midi}
              {...MIDI_HOOK.on(midi)}
              data-held=""
              data-mark={mark}
              cx={middle}
              cy={foot - LIFT[colour] - radius}
              r={mark === 'ring' ? radius - RING / 2 : radius}
              strokeWidth={mark === 'ring' ? RING : undefined}
              className={
                mark === 'ring'
                  ? cn('fill-none', black ? 'stroke-on-key-black' : 'stroke-on-key-white')
                  : black
                    ? 'fill-on-key-black'
                    : 'fill-on-key-white'
              }
            />
          )
        })}
      </g>
      <rect
        x={FRAME / 2}
        y={FRAME / 2}
        width={width - FRAME}
        height={HEIGHT - FRAME}
        rx={CORNER - FRAME / 2}
        fill="none"
        strokeWidth={FRAME}
        vectorEffect="non-scaling-stroke"
        className="stroke-key-black"
      />
    </svg>
  )
}
