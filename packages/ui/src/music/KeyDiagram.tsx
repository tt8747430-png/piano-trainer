import { useId } from 'react'
import { cn } from '../lib/cn'
import { keyboardLayout } from '../lib/keyboard-layout'
import { useTranslation } from 'react-i18next'
import {
  DIAGRAM_KEYS,
  isBlackKey,
  midi,
  printedSymbol,
  type KeyRange,
  type Midi,
  type SpelledNote,
} from '@piano/music'
import { useNoteSpelling } from '../lib'
import { MIDI_HOOK } from '../lib/dom-hooks'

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

function rangeFor(keys: readonly Midi[]): KeyRange {
  const highest = midi(Math.max(TWO_OCTAVES.to, ...keys))
  return { from: TWO_OCTAVES.from, to: isBlackKey(highest) ? midi(highest + 1) : highest }
}

function fromLowOctave(keys: readonly Midi[]): readonly Midi[] {
  if (keys.length === 0) return keys
  const shift = Math.floor((TWO_OCTAVES.from + 11 - Math.min(...keys)) / 12) * 12
  return keys.map((key) => midi(key + shift))
}

export interface DrawnChord {
  readonly symbol: string
  readonly keys: readonly Midi[]
  readonly ring: Midi | null
  readonly notes: readonly SpelledNote[]
}

interface NamedChordProps {
  chord: DrawnChord
  sounding?: boolean
  className?: string
}

interface KeysProps {
  keys: readonly Midi[]
  range?: KeyRange
  marks?: 'dots' | 'filled'
  label?: string
  ring?: Midi | undefined
  sounding?: boolean
  className?: string
}

export const KeyDiagram = (props: (KeysProps & { chord?: undefined }) | NamedChordProps) =>
  props.chord ? <NamedChord {...props} /> : <MarkedKeys {...props} />

function NamedChord({ chord, ...look }: NamedChordProps) {
  const { t } = useTranslation('music')
  const spell = useNoteSpelling()
  return (
    <MarkedKeys
      keys={chord.keys}
      range={DIAGRAM_KEYS}
      ring={chord.ring ?? undefined}
      label={t('chordDiagram', {
        symbol: printedSymbol(chord.symbol),
        notes: chord.notes.map(spell).join(' '),
      })}
      {...look}
    />
  )
}

function MarkedKeys({
  keys,
  range,
  marks = 'dots',
  label,
  ring,
  sounding = false,
  className,
}: KeysProps) {
  const clip = useId()
  const shown = range ? keys : fromLowOctave(keys)
  const { keys: laid, whites } = keyboardLayout(range ?? rangeFor(shown))
  const inner = whites * WHITE
  const width = inner + 2 * FRAME
  const filled = marks === 'filled'
  const height = filled ? FILLED_HEIGHT : HEIGHT
  const blackHeight = height * BLACK
  const held = new Set(shown)
  const lit = filled || sounding
  const fill = sounding ? 'fill-play' : 'fill-key-scale'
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
      className={cn('block size-auto', filled ? 'w-26 shrink-0' : 'w-full', className)}
    >
      <defs>
        <clipPath id={clip}>
          <rect
            x={FRAME / 2}
            y={FRAME / 2}
            width={width - FRAME}
            height={height - FRAME}
            rx={CORNER - FRAME / 2}
          />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clip})`}>
        <rect width={width} height={height} className="fill-key-white" />
        {lit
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
            className="stroke-ink"
          />
        ))}
        {placed
          .filter((key) => key.black)
          .map((key) => (
            <rect
              key={key.midi}
              {...MIDI_HOOK.on(key.midi)}
              data-held={lit && key.mark ? '' : undefined}
              x={key.middle - (WHITE * BLACK) / 2}
              y={0}
              width={WHITE * BLACK}
              height={blackHeight}
              className={lit && key.mark ? fill : 'fill-ink'}
            />
          ))}
        {placed.map(({ midi: key, black, middle, mark }) => {
          if (!mark || filled) return null
          const colour = black ? 'black' : 'white'
          const radius = DOT[colour]
          const foot = black ? blackHeight : height - FRAME
          const onInk = black && !lit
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
                  ? cn('fill-none', onInk ? 'stroke-paper' : 'stroke-ink')
                  : onInk
                    ? 'fill-paper'
                    : 'fill-ink'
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
        className="stroke-ink"
      />
    </svg>
  )
}
