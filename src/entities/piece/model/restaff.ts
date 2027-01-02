import {
  endVoiceOf,
  NOTE_VOICES,
  voiceField,
  voiceOf,
  type BarClefs,
  type NoteVoice,
  type PartOffsets,
} from '@piano/music'
import {
  isSingleStaff,
  isStaffId,
  singleStaff,
  staffPlace,
  type Cue,
  type LyricsPlaces,
  type Moves,
  type StaffId,
  type VoicePlaces,
} from '@piano/music/notation'
import type { Draft, DraftRest, DraftSection, DraftSpan, DraftStaff } from './draft'
import { everyFormat } from './every-format'
import { crossingTo, layerAcross, type NoteLayer } from './layers'
import type { LayoutFormat, LayoutPlaces, VoicesShown } from './piece-layout'
import { restaffedPlayers } from './players'

type PlaceOf = (place: number) => number | null

interface VoicePlace {
  readonly place: number
  readonly voice: NoteVoice
}

export type VoicePlaceOf = (from: VoicePlace) => VoicePlace | null

export const inItsStaff =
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

function movesMoved(moves: Moves, voicePlaceOf: VoicePlaceOf): Moves {
  const moved: Record<string, PartOffsets> = {}
  for (const [ref, parts] of Object.entries(moves)) {
    const [staff, at] = ref.split('@')
    if (!isStaffId(staff) || !isSingleStaff(staff)) {
      moved[ref] = parts
      continue
    }
    const places = NOTE_VOICES.flatMap(
      (voice) => voicePlaceOf({ place: staffPlace(staff), voice })?.place ?? [],
    )
    for (const place of new Set(places)) {
      const to = `${singleStaff(place)}@${at}`
      moved[to] = { ...moved[to], ...parts }
    }
  }
  return moved
}

export const voicesIn = (staff: Pick<DraftStaff, 'notes'>): readonly NoteVoice[] => {
  const sounding = new Set(staff.notes.map(voiceOf))
  return NOTE_VOICES.filter((voice) => voice === 1 || sounding.has(voice))
}

export function voicesMoved(
  voices: VoicesShown,
  staves: Draft['staves'],
  voicePlaceOf: VoicePlaceOf,
  isShown: (place: number) => boolean = () => true,
): VoicesShown {
  const shown = new Map<number, Set<NoteVoice>>()
  const chosen = new Set<number>()
  staves.forEach((staff, place) => {
    const listed = voices[singleStaff(place)]
    const inUse = voicesIn(staff)
    const showing = isShown(place) ? (listed ?? inUse) : []
    for (const voice of new Set([...inUse, ...showing])) {
      const to = voicePlaceOf({ place, voice })
      if (!to) continue
      if (listed || !isShown(place)) chosen.add(to.place)
      if (showing.includes(voice))
        shown.set(to.place, new Set([...(shown.get(to.place) ?? []), to.voice]))
    }
  })
  return Object.fromEntries([
    ...Object.entries(voices).filter(([staff]) => isStaffId(staff) && !isSingleStaff(staff)),
    ...[...shown].flatMap(([place, own]) =>
      chosen.has(place)
        ? [[singleStaff(place), NOTE_VOICES.filter((voice) => own.has(voice))] as const]
        : [],
    ),
  ])
}

export const placesRestaffed = (
  { moves, cues }: LayoutPlaces,
  placeOf: PlaceOf,
  voicePlaceOf: VoicePlaceOf = inItsStaff(placeOf),
): LayoutPlaces => ({
  ...(moves ? { moves: movesMoved(moves, voicePlaceOf) } : {}),
  ...(cues ? { cues: cuesMoved(cues, placeOf) } : {}),
})

const formatMoved = (
  format: LayoutFormat,
  staves: Draft['staves'],
  placeOf: PlaceOf,
  voicePlaceOf: VoicePlaceOf,
): LayoutFormat => ({
  ...format,
  ...placesRestaffed(format, placeOf, voicePlaceOf),
  ...(format.movements
    ? {
        movements: Object.fromEntries(
          Object.entries(format.movements).map(([id, places]) => [
            id,
            placesRestaffed(places, placeOf, voicePlaceOf),
          ]),
        ),
      }
    : {}),
  ...(format.voices ? { voices: voicesMoved(format.voices, staves, voicePlaceOf) } : {}),
  ...(format.lyricsPlaces ? { lyricsPlaces: lyricsMoved(format.lyricsPlaces, voicePlaceOf) } : {}),
  ...(format.staffScales ? { staffScales: byStaffMoved(format.staffScales, placeOf) } : {}),
  ...(format.staffRooms ? { staffRooms: byStaffMoved(format.staffRooms, placeOf) } : {}),
})

interface LayerVoice {
  readonly layer: NoteLayer
  readonly voice: NoteVoice
}

function layerVoiceMoved(from: LayerVoice, voicePlaceOf: VoicePlaceOf): LayerVoice | null {
  if (!isSingleStaff(from.layer)) return from
  const to = voicePlaceOf({ place: staffPlace(from.layer), voice: from.voice })
  return to && { layer: singleStaff(to.place), voice: to.voice }
}

function restMoved(rest: DraftRest, voicePlaceOf: VoicePlaceOf): DraftRest[] {
  const to = layerVoiceMoved({ layer: rest.layer, voice: voiceOf(rest) }, voicePlaceOf)
  if (!to) return []
  const { voice: _was, ...own } = rest
  return [{ ...own, ...voiceField(to.voice), layer: to.layer }]
}

function spanMoved(span: DraftSpan, voicePlaceOf: VoicePlaceOf): DraftSpan[] {
  const from = layerVoiceMoved({ layer: span.layer, voice: voiceOf(span) }, voicePlaceOf)
  if (!from) return []
  const start = { ...voiceField(from.voice), layer: from.layer }
  if (span.kind === 'hairpin') {
    const { voice: _was, ...own } = span
    return [{ ...own, ...start }]
  }
  const { voice: _was, endsOn: across, endVoice: _endVoice, ...own } = span
  const end = layerVoiceMoved(
    { layer: layerAcross(span.layer, across), voice: endVoiceOf(span) },
    voicePlaceOf,
  )
  if (!end) return []
  const endsOn = crossingTo(from.layer, end.layer)
  if (!endsOn && from.layer !== end.layer) return []
  return [
    {
      ...own,
      ...start,
      ...(endsOn ? { endsOn } : {}),
      ...(end.voice === from.voice ? {} : { endVoice: end.voice }),
    },
  ]
}

export const sectionsRestaffed = (
  sections: readonly DraftSection[],
  placeOf: PlaceOf,
): DraftSection[] =>
  sections.map((section) => ({
    ...section,
    systems: section.systems.map((system) =>
      system.map((bar) => {
        if (!bar.clefs) return bar
        const { clefs, ...others } = bar
        const moved = clefsMoved(clefs, placeOf)
        return Object.keys(moved).length > 0 ? { ...others, clefs: moved } : others
      }),
    ),
  }))

export function withPianoAt(
  { pianoAt: _was, ...draft }: Draft,
  pianoAt: number | undefined,
): Draft {
  return pianoAt === undefined || pianoAt >= draft.staves.length ? draft : { ...draft, pianoAt }
}

export function restaffed(
  draft: Draft,
  placeOf: PlaceOf,
  voicePlaceOf: VoicePlaceOf = inItsStaff(placeOf),
): Draft {
  const { players: _players, ...rest } = draft
  const players = restaffedPlayers(draft.players, placeOf)
  return {
    ...rest,
    ...(players ? { players } : {}),
    spans: draft.spans.flatMap((span) => spanMoved(span, voicePlaceOf)),
    rests: draft.rests.flatMap((mark) => restMoved(mark, voicePlaceOf)),
    sections: sectionsRestaffed(draft.sections, placeOf),
    layouts: everyFormat(draft.layouts, (format) =>
      formatMoved(format, draft.staves, placeOf, voicePlaceOf),
    ),
    moved: [
      ...(draft.moved ?? []),
      { staves: draft.staves.map((_, place) => voicePlaceOf({ place, voice: 1 })?.place ?? null) },
    ],
  }
}
