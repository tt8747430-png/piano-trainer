import type { Midi, Tick } from '@piano/music'

interface StaffColumn {
  readonly tick: Tick
  readonly keys: readonly number[]
}

export function struckTick(
  columns: readonly StaffColumn[],
  struck: ReadonlySet<Midi>,
): Tick | null {
  if (struck.size === 0) return null
  const keys = [...struck].toSorted((a, b) => a - b)
  const shifted = (octave: number) =>
    columns.find(
      (column) =>
        column.keys.length === keys.length &&
        column.keys.every((key, at) => key + octave === keys[at]),
    )
  return (shifted(0) ?? shifted(12) ?? shifted(-12))?.tick ?? null
}
