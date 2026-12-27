import type { BarClefs } from '@/shared/lib/music'
import { isSingleStaff, isStaffId, singleStaff, staffPlace } from '@/shared/lib/notation'
import type { Draft } from './draft'
import type { NoteLayer } from './layers'
import type { LayoutFormat } from './piece-layout'
import { restaffedPlayers } from './players'

export type PlaceOf = (place: number) => number | null

function clefsMoved(clefs: BarClefs, placeOf: PlaceOf): BarClefs {
  return Object.fromEntries(
    Object.entries(clefs).flatMap(([key, clef]) => {
      const place = Number(key)
      if (!Number.isInteger(place)) return [[key, clef]]
      const to = placeOf(place)
      return to === null ? [] : [[String(to), clef]]
    }),
  )
}

function byStaffMoved<Value>(
  values: Readonly<Record<string, Value>>,
  placeOf: PlaceOf,
): Record<string, Value> {
  return Object.fromEntries(
    Object.entries(values).flatMap(([staff, value]) => {
      if (!isStaffId(staff) || !isSingleStaff(staff)) return [[staff, value]]
      const to = placeOf(staffPlace(staff))
      return to === null ? [] : [[singleStaff(to), value]]
    }),
  )
}

const formatMoved = (format: LayoutFormat, placeOf: PlaceOf): LayoutFormat => ({
  ...format,
  ...(format.voices ? { voices: byStaffMoved(format.voices, placeOf) } : {}),
  ...(format.staffScales ? { staffScales: byStaffMoved(format.staffScales, placeOf) } : {}),
  ...(format.staffRooms ? { staffRooms: byStaffMoved(format.staffRooms, placeOf) } : {}),
})

export function restaffed(draft: Draft, placeOf: PlaceOf): Draft {
  const onStaff = <Mark extends { readonly layer: NoteLayer }>(mark: Mark): Mark[] => {
    if (!isSingleStaff(mark.layer)) return [mark]
    const to = placeOf(staffPlace(mark.layer))
    return to === null ? [] : [{ ...mark, layer: singleStaff(to) }]
  }
  const { players: _players, ...rest } = draft
  const players = restaffedPlayers(draft.players, placeOf)
  const { score, parts, custom } = draft.layouts
  return {
    ...rest,
    ...(players ? { players } : {}),
    spans: draft.spans.flatMap(onStaff),
    rests: draft.rests.flatMap(onStaff),
    sections: draft.sections.map((section) => ({
      ...section,
      systems: section.systems.map((system) =>
        system.map((bar) => {
          if (!bar.clefs) return bar
          const { clefs, ...others } = bar
          const moved = clefsMoved(clefs, placeOf)
          return Object.keys(moved).length > 0 ? { ...others, clefs: moved } : others
        }),
      ),
    })),
    layouts: {
      ...(score ? { score: formatMoved(score, placeOf) } : {}),
      ...(parts
        ? {
            parts: Object.fromEntries(
              Object.entries(parts).map(([id, format]) => [id, formatMoved(format, placeOf)]),
            ),
          }
        : {}),
      ...(custom
        ? {
            custom: custom.map((layout) =>
              layout.format ? { ...layout, format: formatMoved(layout.format, placeOf) } : layout,
            ),
          }
        : {}),
    },
  }
}
