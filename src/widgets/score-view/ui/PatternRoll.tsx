import { meterParts } from '@/shared/lib/music'
import type { PatternSample } from '../model/pattern-sample'

const WIDTH = 340
const HEIGHT = 68
const LANES = { rh: { top: 4, bottom: 30 }, lh: { top: 40, bottom: 64 } } as const
const NOTE = 7

export function PatternRoll({
  sample,
  label,
  units = WIDTH,
}: {
  sample: PatternSample
  label: string
  units?: number
}) {
  const notes = sample.sounds.flatMap((sound) =>
    sound.kind === 'note' && (sound.part === 'rh' || sound.part === 'lh')
      ? [{ ...sound, part: sound.part }]
      : [],
  )
  const end = Math.max(...notes.map((note) => note.at + note.duration), 0)
  const { count } = meterParts(sample.music.meter)
  const beats = Math.max(sample.music.bars.length, 1) * count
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
