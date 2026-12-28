import { meterParts, type Meter, type Midi } from '@piano/music'

const WIDTH = 340
const HEIGHT = 68
const LANES = { rh: { top: 4, bottom: 30 }, lh: { top: 40, bottom: 64 } } as const
const NOTE = 7

export interface RollNote {
  readonly at: number
  readonly duration: number
  readonly midi: Midi
  readonly part: 'rh' | 'lh'
}

export function PatternRoll({
  notes,
  meter,
  bars,
  label,
  units = WIDTH,
}: {
  notes: readonly RollNote[]
  meter: Meter
  bars: number
  label: string
  units?: number
}) {
  const end = Math.max(...notes.map((note) => note.at + note.duration), 0)
  const { count } = meterParts(meter)
  const beats = Math.max(bars, 1) * count
  const x = (seconds: number) => (end > 0 ? (seconds / end) * units : 0)
  const lane = (part: 'rh' | 'lh') => {
    const pitches = notes.filter((note) => note.part === part).map((note) => note.midi)
    const low = Math.min(...pitches)
    const high = Math.max(...pitches)
    const { top, bottom } = LANES[part]
    return (midi: number) =>
      high === low
        ? (top + bottom - NOTE) / 2
        : bottom - NOTE - ((midi - low) / (high - low)) * (bottom - top - NOTE)
  }
  const y = { rh: lane('rh'), lh: lane('lh') }
  return (
    <svg viewBox={`0 0 ${units} ${HEIGHT}`} role="img" aria-label={label} className="block w-full">
      {Array.from({ length: beats + 1 }, (_, beat) => (
        <path
          key={beat}
          d={`M${(beat / beats) * units} 0V${HEIGHT}`}
          className="stroke-muted"
          strokeWidth={beat % count === 0 ? 1.5 : 0.8}
        />
      ))}
      <path d={`M0 ${HEIGHT / 2 + 2}H${units}`} className="stroke-border" />
      {notes.map((note, index) => (
        <rect
          key={index}
          x={x(note.at) + 2}
          y={y[note.part](note.midi)}
          width={Math.max(x(note.duration) - 4, 3)}
          height={NOTE}
          rx={3}
          fill={note.part === 'rh' ? 'var(--roll-upper)' : 'var(--roll-lower)'}
        />
      ))}
    </svg>
  )
}
