import { useId } from 'react'
import { cn } from '../lib/cn'
import { keyboardLayout } from './keyboard-layout'
import { FRAME, fromLowOctave, HEIGHT, rangeFor, WHITE } from './key-diagram-size'
import { useTranslation } from 'react-i18next'
import {
  DIAGRAM_KEYS,
  printedSymbol,
  type KeyRange,
  type Midi,
  type SpelledNote,
} from '@piano/music'
import { useNoteSpelling } from '../lib'
import { MIDI_HOOK } from '../lib/dom-hooks'

const FILLED_HEIGHT = 94
const CORNER = 6
const BLACK = 0.6
const DOT = { white: WHITE * 0.25, black: WHITE * 0.21 } as const
const PAPER_DOT = { white: WHITE * 0.36, black: WHITE * 0.29 } as const
const LIFT = { white: HEIGHT * 0.09, black: HEIGHT * 0.07 } as const
const RING = 1.5
const PAPER_RING = 2.5

type Mark = 'dot' | 'ring'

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
  onPaper?: boolean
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
  onPaper = false,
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
  const dots = onPaper ? PAPER_DOT : DOT
  const ringed = onPaper ? PAPER_RING : RING
  const lines = onPaper ? undefined : 'non-scaling-stroke'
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
      className={cn(
        'block size-auto overflow-visible',
        filled ? 'w-26 shrink-0' : 'w-full',
        className,
      )}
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
        <rect width={width} height={height} className={onPaper ? 'fill-paper' : 'fill-key-white'} />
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
            vectorEffect={lines}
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
              strokeWidth={1}
              vectorEffect={lines}
              className={cn('stroke-ink', lit && key.mark ? fill : 'fill-ink')}
            />
          ))}
        {placed.map(({ midi: key, black, middle, mark }) => {
          if (!mark || filled) return null
          const colour = black ? 'black' : 'white'
          const radius = dots[colour]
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
              r={mark === 'ring' ? radius - ringed / 2 : radius}
              strokeWidth={mark === 'ring' ? ringed : undefined}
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
        vectorEffect={lines}
        className="stroke-ink"
      />
    </svg>
  )
}
