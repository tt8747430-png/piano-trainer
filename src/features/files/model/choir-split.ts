import {
  choirPairOf,
  restaffedPlayers,
  withLayoutFormat,
  type ChoirVoice,
  type Draft,
  type DraftNote,
  type DraftSpan,
  type DraftStaff,
  spanOf,
} from '@/entities/piece'
import { isSingleStaff, singleStaff, staffPlace } from '@/shared/lib/notation'
import type { LocalText } from '@/shared/i18n'
import type { BarClefs, Clef, OtherVoice, Span } from '@/shared/lib/music'

const CHOIR_STAFF: Readonly<Record<ChoirVoice, { readonly name: LocalText; readonly clef: Clef }>> =
  {
    soprano: { name: { en: 'Soprano', ru: 'Сопрано' }, clef: 'treble' },
    alto: { name: { en: 'Alto', ru: 'Альт' }, clef: 'treble' },
    tenor: { name: { en: 'Tenor', ru: 'Тенор' }, clef: 'treble-8vb' },
    bass: { name: { en: 'Bass', ru: 'Бас' }, clef: 'bass' },
  }

const BY_ORDER: readonly (readonly [ChoirVoice, ChoirVoice])[] = [
  ['soprano', 'alto'],
  ['tenor', 'bass'],
]

const sungApart = (staff: DraftStaff) =>
  staff.notes.some((n) => n.voice === 2 && n.lyrics !== undefined) &&
  staff.notes.some((n) => n.voice === undefined && n.lyrics !== undefined)

const LOWER_VOICES: ReadonlySet<OtherVoice> = new Set([2, 4])

function unvoiced(span: Span): Span {
  if (span.kind === 'slur') {
    const { voice: _was, ...own } = span
    return own
  }
  const { voice: _was, ...own } = span
  return own
}

function inVoice(n: DraftNote, voice: OtherVoice | undefined): DraftNote {
  const { voice: _was, ...rest } = n
  return voice === undefined ? rest : { ...rest, voice }
}

function byVoices(notes: readonly DraftNote[]): readonly [DraftNote[], DraftNote[]] {
  const upper: DraftNote[] = []
  const lower: DraftNote[] = []
  for (const n of notes) {
    const low = n.voice !== undefined && LOWER_VOICES.has(n.voice)
    const extra = n.voice === 3 || n.voice === 4 ? 2 : undefined
    if (low) lower.push(inVoice(n, extra))
    else upper.push(inVoice(n, extra))
  }
  return [upper, lower]
}

function byPitch(notes: readonly DraftNote[]): readonly [DraftNote[], DraftNote[]] {
  const upper: DraftNote[] = []
  const lower: DraftNote[] = []
  const starts = new Map<number, DraftNote[]>()
  for (const n of notes) starts.set(n.startTick, [...(starts.get(n.startTick) ?? []), n])
  for (const struck of starts.values()) {
    const sorted = [...struck].sort((a, b) => b.midi - a.midi)
    const [top, ...rest] = sorted
    if (!top) continue
    upper.push(top)
    if (rest.length === 0) lower.push(top)
    else lower.push(...rest.map((n) => ({ ...n, ...(top.lyrics ? { lyrics: top.lyrics } : {}) })))
  }
  return [upper, lower]
}

const struckTogether = (staff: DraftStaff) => {
  const starts = staff.notes.map((n) => n.startTick)
  return new Set(starts).size < starts.length
}

const pairOf = (staff: DraftStaff, order: number): readonly [ChoirVoice, ChoirVoice] | undefined =>
  sungApart(staff)
    ? (choirPairOf(staff.name) ?? BY_ORDER[order])
    : staff.notes.some((n) => n.voice !== undefined) || struckTogether(staff)
      ? choirPairOf(staff.name)
      : undefined

function clefsMoved(clefs: BarClefs, placeOf: (place: number) => number): BarClefs {
  return Object.fromEntries(
    Object.entries(clefs).map(([key, clef]) => {
      const place = Number(key)
      return [Number.isInteger(place) ? String(placeOf(place)) : key, clef]
    }),
  )
}

export function choirSplit(draft: Draft): Draft {
  const split = new Map<number, readonly [ChoirVoice, ChoirVoice]>()
  draft.staves.forEach((staff, place) => {
    const pair = pairOf(staff, split.size)
    if (pair) split.set(place, pair)
  })
  if (split.size === 0) return draft
  const placeOf = (place: number) => place + [...split.keys()].filter((each) => each < place).length
  const staves = draft.staves.flatMap((staff, place): DraftStaff[] => {
    const pair = split.get(place)
    if (!pair) return [staff]
    const voiced = staff.notes.some((n) => n.voice !== undefined)
    const [upper, lower] = voiced ? byVoices(staff.notes) : byPitch(staff.notes)
    const { name: _name, clef: _clef, notes: _notes, ...rest } = staff
    return [
      { ...rest, ...CHOIR_STAFF[pair[0]], notes: upper },
      { ...rest, ...CHOIR_STAFF[pair[1]], notes: lower },
    ]
  })
  const sections = draft.sections.map((section) => ({
    ...section,
    systems: section.systems.map((system) =>
      system.map((bar) => {
        if (!bar.clefs) return bar
        const kept = Object.fromEntries(
          Object.entries(bar.clefs).filter(([key]) => !split.has(Number(key))),
        )
        return { ...bar, clefs: clefsMoved(kept, placeOf) }
      }),
    ),
  }))
  const spans = draft.spans.map((span): DraftSpan => {
    const { layer } = span
    if (!isSingleStaff(layer)) return span
    const place = staffPlace(layer)
    const moved = placeOf(place)
    if (!split.has(place)) return { ...span, layer: singleStaff(moved) }
    const voiced = draft.staves[place]?.notes.some((n) => n.voice !== undefined) === true
    const low = voiced && span.voice !== undefined && LOWER_VOICES.has(span.voice)
    const extra = span.voice === 3 || span.voice === 4 ? 2 : undefined
    return {
      ...unvoiced(spanOf(span)),
      ...(extra === undefined ? {} : { voice: extra }),
      layer: singleStaff(low ? moved + 1 : moved),
    }
  })
  const players = restaffedPlayers(draft.players, placeOf)
  return {
    ...draft,
    staves,
    sections,
    spans,
    lyricsOn: typeof draft.lyricsOn === 'number' ? placeOf(draft.lyricsOn) : draft.lyricsOn,
    ...(players ? { players } : {}),
    layouts: withLayoutFormat(draft.layouts, 'score', { ...draft.layouts.score, condense: true }),
  }
}
