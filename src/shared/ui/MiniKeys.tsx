import { cn } from '@/shared/lib'
import type { Midi } from '@/shared/lib/music'

const LOW = 53
const HIGH = 76
const NATURAL = new Set([0, 2, 4, 5, 7, 9, 11])
const WHITES = Array.from({ length: HIGH - LOW + 1 }, (_, i) => LOW + i).filter((m) =>
  NATURAL.has(m % 12),
)
const WIDTH = 100 / WHITES.length
const BLACK_WIDTH = WIDTH * 0.6

const placed = (keys: readonly Midi[]): ReadonlySet<number> => {
  if (keys.length === 0) return new Set()
  const low = Math.min(...keys)
  const shift = Math.floor((LOW + 11 - low) / 12) * 12
  return new Set(keys.map((key) => key + shift))
}

export function MiniKeys({
  keys,
  sounding = false,
  className,
}: {
  keys: readonly Midi[]
  sounding?: boolean
  className?: string
}) {
  const held = placed(keys)
  const fill = sounding ? 'bg-primary' : 'bg-[var(--key-chord)]'
  return (
    <div
      aria-hidden
      className={cn(
        'relative isolate h-11.5 w-26 shrink-0 overflow-hidden rounded-control bg-border',
        className,
      )}
    >
      {WHITES.map((midi, i) => (
        <span
          key={midi}
          className={cn(
            'key-face-white absolute top-0 h-full rounded-b-[5px] border-e border-border',
            held.has(midi) ? fill : 'bg-[var(--key-white)]',
          )}
          style={{ left: `${i * WIDTH}%`, width: `${WIDTH}%` }}
        />
      ))}
      {WHITES.flatMap((midi, i) =>
        NATURAL.has((midi + 1) % 12) || midi + 1 > HIGH
          ? []
          : [
              <span
                key={midi + 1}
                className={cn(
                  'key-face-black absolute top-0 z-10 h-7 rounded-b-[3px]',
                  held.has(midi + 1) ? fill : 'bg-[var(--key-black)]',
                )}
                style={{ left: `${(i + 1) * WIDTH - BLACK_WIDTH / 2}%`, width: `${BLACK_WIDTH}%` }}
              />,
            ],
      )}
      <span className="key-felt absolute inset-x-0 top-0 z-20" />
    </div>
  )
}
