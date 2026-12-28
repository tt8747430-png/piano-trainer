import { useId } from 'react'
import { cn } from '../lib/cn'
import { keyboardLayout } from '../lib/keyboard-layout'
import { midi, type KeyRange, type Midi } from '@piano/music'
import { MIDI_HOOK } from '../dom-hooks'

const WHITE = 15
const HEIGHT = 72
const FILLED_HEIGHT = 94
const FRAME = 2
const CORNER = 6
const BLACK = 0.6
const DOT = { white: WHITE * 0.25, black: WHITE * 0.21 } as const
const LIFT = { white: HEIGHT * 0.09, black: HEIGHT * 0.07 } as const
const RING = 1.5

const TWO_OCTAVES: KeyRange = { from: midi(53), to: midi(76) }

type Mark = 'dot' | 'ring'

function inTwoOctaves(keys: readonly Midi[]): readonly Midi[] {
  if (keys.length === 0) return keys
  const shift = Math.floor((TWO_OCTAVES.from + 11 - Math.min(...keys)) / 12) * 12
  return keys.map((key) => midi(key + shift))
}

export function KeyDiagram({
  keys,
  range,
  marks = 'dots',
  label,
  ring,
  sounding = false,
  muted = false,
  className,
}: {
  keys: readonly Midi[]
  range?: KeyRange
  marks?: 'dots' | 'filled'
  label?: string
  ring?: Midi | undefined
  sounding?: boolean
  muted?: boolean
  className?: string
}) {
  const clip = useId()
  const { keys: laid, whites } = keyboardLayout(range ?? TWO_OCTAVES)
  const inner = whites * WHITE
  const width = inner + 2 * FRAME
  const filled = marks === 'filled'
  const height = filled ? FILLED_HEIGHT : HEIGHT
  const blackHeight = height * BLACK
  const held = new Set(range ? keys : inTwoOctaves(keys))
  const fill = sounding ? 'fill-play' : 'fill-(--key-chord)'
  const markOf = (key: Midi): Mark | null => (!held.has(key) ? null : key === ring ? 'ring' : 'dot')
  const placed = laid.map((key) => {
    const middle = FRAME + ((key.left + key.width / 2) / 100) * inner
    return { midi: key.midi, black: key.black, middle, mark: markOf(key.midi) }
  })
  return (
    <svg
      {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}
      data-slot="key-diagram"
      viewBox={`0 0 ${width} ${height}`}
      data-muted={muted ? '' : undefined}
      className={cn(
        'block h-auto data-muted:opacity-[0.38]',
        filled ? 'w-26 shrink-0' : 'w-full',
        className,
      )}
    >
      <defs>
        <clipPath id={clip}>
          <rect width={width} height={height} rx={CORNER} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clip})`}>
        <rect width={width} height={height} className="fill-key-white" />
        {filled
          ? placed
              .filter((key) => !key.black && key.mark)
              .map((key) => (
                <rect
                  key={key.midi}
                  {...MIDI_HOOK.on(key.midi)}
                  data-held=""
                  x={key.middle - WHITE / 2}
                  y={0}
                  width={WHITE}
                  height={height}
                  className={fill}
                />
              ))
          : null}
        {Array.from({ length: whites - 1 }, (_, i) => (
          <line
            key={i}
            x1={FRAME + (i + 1) * WHITE}
            x2={FRAME + (i + 1) * WHITE}
            y1={0}
            y2={height}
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
              data-held={filled && key.mark ? '' : undefined}
              x={key.middle - (WHITE * BLACK) / 2}
              y={0}
              width={WHITE * BLACK}
              height={blackHeight}
              className={filled && key.mark ? fill : 'fill-key-black'}
            />
          ))}
        {placed.map(({ midi: key, black, middle, mark }) => {
          if (!mark || filled) return null
          const colour = black ? 'black' : 'white'
          const radius = DOT[colour]
          const foot = black ? blackHeight : height - FRAME
          return (
            <circle
              key={key}
              {...MIDI_HOOK.on(key)}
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
        height={height - FRAME}
        rx={CORNER - FRAME / 2}
        fill="none"
        strokeWidth={FRAME}
        vectorEffect="non-scaling-stroke"
        className="stroke-key-black"
      />
    </svg>
  )
}
