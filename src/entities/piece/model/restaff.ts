import { NOTE_VOICES, type BarClefs, type NoteVoice } from '@piano/music'
import {
  isSingleStaff,
  isStaffId,
  singleStaff,
  staffPlace,
  type Cue,
  type LyricsPlaces,
  type StaffId,
  type VoicePlaces,
} from '@piano/music/notation'
import type { Draft, DraftSpan } from './draft'
import { everyFormat } from './every-format'
import { crossingTo, layerAcross, type NoteLayer } from './layers'
import type { LayoutFormat } from './piece-layout'
import { restaffedPlayers } from './players'

export type PlaceOf = (place: number) => number | null

interface VoicePlace {
  readonly place: number
  readonly voice: NoteVoice
}

export type VoicePlaceOf = (from: VoicePlace) => VoicePlace | null

const inItsStaff =
  (placeOf: PlaceOf): VoicePlaceOf =>
  ({ place, voice }) => {
    const to = placeOf(place)
    return to === null ? null : { place: to, voice }
  }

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

const cuesMoved = (cues: readonly Cue[], placeOf: PlaceOf): Cue[] =>
  cues.flatMap((cue) => {
    const staff = placeOf(staffPlace(cue.staff))
    const from = placeOf(staffPlace(cue.from))
    if (staff === null || from === null) return []
    return [{ ...cue, staff: singleStaff(staff), from: singleStaff(from) }]
  })

function lyricsMoved(places: LyricsPlaces, voicePlaceOf: VoicePlaceOf): LyricsPlaces {
  const moved: Partial<Record<StaffId, VoicePlaces>> = {}
  for (const [staff, own] of Object.entries(places)) {
    if (!isStaffId(staff)) continue
    for (const voice of NOTE_VOICES) {
      const lyrics = own?.[voice]
      if (!lyrics) continue
      const to = isSingleStaff(staff) ? voicePlaceOf({ place: staffPlace(staff), voice }) : null
      if (isSingleStaff(staff) && !to) continue
      const on = to ? singleStaff(to.place) : staff
      moved[on] = { ...moved[on], [to?.voice ?? voice]: lyrics }
    }
  }
  return moved
}

const formatMoved = (
  format: LayoutFormat,
  placeOf: PlaceOf,
  voicePlaceOf: VoicePlaceOf,
): LayoutFormat => ({
  ...format,
  ...(format.voices ? { voices: byStaffMoved(format.voices, placeOf) } : {}),
  ...(format.lyricsPlaces ? { lyricsPlaces: lyricsMoved(format.lyricsPlaces, voicePlaceOf) } : {}),
  ...(format.staffScales ? { staffScales: byStaffMoved(format.staffScales, placeOf) } : {}),
  ...(format.cues ? { cues: cuesMoved(format.cues, placeOf) } : {}),
  ...(format.staffRooms ? { staffRooms: byStaffMoved(format.staffRooms, placeOf) } : {}),
})

export function restaffed(
  draft: Draft,
  placeOf: PlaceOf,
  voicePlaceOf: VoicePlaceOf = inItsStaff(placeOf),
): Draft {
  const onStaff = <Mark extends { readonly layer: NoteLayer }>(mark: Mark): Mark[] => {
    if (!isSingleStaff(mark.layer)) return [mark]
    const to = placeOf(staffPlace(mark.layer))
    return to === null ? [] : [{ ...mark, layer: singleStaff(to) }]
  }
  const spanOnStaves = (span: DraftSpan): DraftSpan[] => {
    const [moved] = onStaff(span)
    if (!moved || moved.kind === 'hairpin' || !moved.endsOn) return moved ? [moved] : []
    const [end] = onStaff({ layer: layerAcross(span.layer, moved.endsOn) })
    const endsOn = end && crossingTo(moved.layer, end.layer)
    return endsOn ? [{ ...moved, endsOn }] : []
  }
  const { players: _players, ...rest } = draft
  const players = restaffedPlayers(draft.players, placeOf)
  return {
    ...rest,
    ...(players ? { players } : {}),
    spans: draft.spans.flatMap(spanOnStaves),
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
    layouts: everyFormat(draft.layouts, (format) => formatMoved(format, placeOf, voicePlaceOf)),
    moved: [
      ...(draft.moved ?? []),
      { staves: draft.staves.map((_, place) => voicePlaceOf({ place, voice: 1 })?.place ?? null) },
    ],
  }
}
