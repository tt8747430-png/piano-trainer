import { cn } from '@piano/ui/lib'
import { UNIT_DOT, unitNote, type TempoUnit } from '@/shared/lib/music'

export function UnitNote({ unit, className }: { unit: TempoUnit; className?: string }) {
  const [note, dot] = unitNote(unit).split(UNIT_DOT)
  return (
    <span data-slot="unit-note" className={cn('font-music', className)}>
      {note}
      {dot === undefined ? null : (
        <svg
          aria-hidden
          viewBox="0 0 2 2"
          className="ml-[0.06em] inline-block size-[0.15em] -translate-y-[0.05em] align-baseline"
        >
          <circle cx="1" cy="1" r="1" fill="currentColor" />
        </svg>
      )}
    </span>
  )
}
