import { cn } from './lib/cn'
import { PAINT, type Paint } from './paint'

export type LevelRank = 1 | 2 | 3 | 4

const PIPS = [
  { pip: 1, height: 'h-1.5' },
  { pip: 2, height: 'h-2' },
  { pip: 3, height: 'h-2.5' },
  { pip: 4, height: 'h-3' },
] as const

interface Beat {
  readonly notes: number
  readonly beams: number
  readonly apart: number
  readonly head: number
  readonly paint: Paint
}

const BEATS: Readonly<Record<LevelRank, Beat>> = {
  1: { notes: 1, beams: 0, apart: 0, head: 5, paint: 'grass' },
  2: { notes: 2, beams: 1, apart: 15, head: 4.6, paint: 'sky' },
  3: { notes: 4, beams: 2, apart: 8.6, head: 3.5, paint: 'sand' },
  4: { notes: 8, beams: 3, apart: 4.4, head: 2.2, paint: 'lilac' },
}
const TILE = 44
const RISE = 6
const STEM = 19
const STEM_WIDTH = 1.4
const BEAM = 2.6
const BEAM_APART = 4.2

function BeatDrawing({ beat: { notes, beams, apart, head } }: { beat: Beat }) {
  const width = apart * (notes - 1)
  const side = head - STEM_WIDTH / 2
  const slope = width === 0 ? 0 : RISE / width
  const heads = Array.from({ length: notes }, (_, at) => {
    const along = at * apart
    return {
      x: (TILE - width) / 2 + along - (notes === 1 ? 1 : side / 2),
      y: 31 + (width * slope) / 2 - along * slope,
    }
  })
  const [first, last] = [heads[0], heads.at(-1)]
  return (
    <svg viewBox={`0 0 ${TILE} ${TILE}`} className="size-full">
      {heads.map(({ x, y }) => (
        <g key={x}>
          <ellipse
            cx={x}
            cy={y}
            rx={head}
            ry={head * 0.74}
            transform={`rotate(-20 ${x} ${y})`}
            className="fill-current"
          />
          <path
            d={`M${x + side} ${y - 1}V${y - STEM}`}
            strokeWidth={STEM_WIDTH}
            className="stroke-current"
          />
        </g>
      ))}
      {first && last
        ? Array.from({ length: beams }, (_, at) => (
            <path
              key={at}
              d={`M${first.x + side - STEM_WIDTH / 2} ${first.y - STEM + 1 + at * BEAM_APART}L${last.x + side + STEM_WIDTH / 2} ${last.y - STEM + 1 + at * BEAM_APART}`}
              strokeWidth={BEAM}
              className="stroke-current"
            />
          ))
        : null}
    </svg>
  )
}

export function LevelMark({
  rank,
  label,
  size = 'inline',
}: {
  rank: LevelRank
  label?: string
  size?: 'inline' | 'tile'
}) {
  const said = label
    ? { role: 'img', 'aria-label': label, title: label }
    : { 'aria-hidden': true as const }
  if (size === 'tile') {
    const beat = BEATS[rank]
    return (
      <span
        {...said}
        data-slot="level-mark"
        className={cn(
          'size-11 shrink-0 rounded-control text-ink picture-edge large-text:hidden',
          PAINT[beat.paint].full,
        )}
      >
        <BeatDrawing beat={beat} />
      </span>
    )
  }
  return (
    <span {...said} className="inline-flex items-end gap-1">
      {PIPS.map(({ pip, height }) => (
        <span
          key={pip}
          className={cn(
            'w-1 rounded-full',
            height,
            pip <= rank ? 'bg-muted-foreground' : 'bg-border',
          )}
        />
      ))}
    </span>
  )
}
