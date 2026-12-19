import { shownRows } from '@/features/edit-score'
import { layerStaff, type Layer, type NoteLayer } from '@/entities/piece'
import type { StaffId } from '@/shared/lib/notation'

interface Shown {
  readonly chordSymbols: boolean
  readonly hidden: readonly StaffId[]
}

export const EVERY_STAFF: readonly StaffId[] = []

export function rowsInSight(
  draft: { readonly staves: readonly unknown[]; readonly leadSheet: boolean },
  view: Shown,
): Layer[] {
  const rows = shownRows(draft)
  const staves = rows.filter((row): row is NoteLayer => row !== 'chords')
  const kept = staves.filter((row) => !view.hidden.includes(layerStaff(row)))
  const inSight: readonly Layer[] = kept.length > 0 ? kept : staves
  return rows.filter((row) => (row === 'chords' ? view.chordSymbols : inSight.includes(row)))
}

export function layerInSight(
  rows: readonly Layer[],
  inSight: readonly Layer[],
  from: Layer,
  to: Layer,
): Layer {
  if (inSight.includes(to)) return to
  const at = rows.indexOf(to)
  const over = rows
    .slice(0, Math.max(at, 0))
    .reverse()
    .filter((row) => inSight.includes(row))
  const under = rows.slice(at + 1).filter((row) => inSight.includes(row))
  if (from !== to) {
    const [ahead] = rows.indexOf(from) > at ? over : under
    if (ahead) return ahead
    if (inSight.includes(from)) return from
  }
  return under[0] ?? over[0] ?? to
}
