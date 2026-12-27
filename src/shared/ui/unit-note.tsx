import { cn } from '@/shared/lib'
import { UNIT_DOT, unitNote, type TempoUnit } from '@/shared/lib/music'

export function UnitNote({ unit, className }: { unit: TempoUnit; className?: string }) {
  const [note, dot] = unitNote(unit).split(UNIT_DOT)
  return (
    <span data-slot="unit-note" className={cn('font-music', className)}>
      {note}
      {dot === undefined ? null : (
        <span className="ml-[0.06em] inline-block size-[0.11em] -translate-y-[0.05em] rounded-full bg-current" />
      )}
    </span>
  )
}
