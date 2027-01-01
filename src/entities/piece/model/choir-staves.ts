import type { PlacedNote } from '@piano/music/arrangement'
import type { LocalText } from '@piano/ui/lib'
import {
  endStaffOf,
  endVoiceOf,
  NOTE_VOICES,
  voiceField,
  type Clef,
  type NoteVoice,
  type OtherVoice,
  type Span,
} from '@piano/music'
import {
  isSingleStaff,
  singleStaff,
  staffPlace,
  type SingleStaff,
  type StaffId,
} from '@piano/music/notation'
import { byTime, spanOf, type Draft, type DraftSpan, type DraftStaff } from './draft'
import { choirPairOf, choirVoiceOf, groupsOf, playersOf, type ChoirVoice } from './players'
import { restaffed } from './restaff'
import { layoutOf, withLayoutFormat } from './song-layouts'
import {
  playerStaves,
  STAFF_NAME_MAX,
  type Player,
  type PlayerGroup,
  type PlayerId,
  type StaffName,
} from './types'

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

const soundingTicks = (notes: readonly PlacedNote[]): number =>
  notes.reduce((ticks, n) => ticks + n.durationTicks, 0)

const singTogether = (staff: DraftStaff): boolean => {
  const lower = soundingTicks(staff.notes.filter((n) => n.voice === 2))
  const upper = soundingTicks(staff.notes.filter((n) => n.voice === undefined))
  return lower * 2 >= upper && upper * 2 >= lower
}

function unvoiced(span: Span): Span {
  if (span.kind !== 'hairpin') {
    const { voice: _was, endsOn: _staff, endVoice: _voice, ...own } = span
    return own
  }
  const { voice: _was, ...own } = span
  return own
}

function inVoice(n: PlacedNote, voice: OtherVoice | undefined): PlacedNote {
  const { voice: _was, ...rest } = n
  return voice === undefined ? rest : { ...rest, voice }
}

function byVoices(notes: readonly PlacedNote[]): readonly [PlacedNote[], PlacedNote[]] {
  const upper: PlacedNote[] = []
  const lower: PlacedNote[] = []
  for (const n of notes) {
    const low = n.voice !== undefined && LOWER_VOICES.has(n.voice)
    const extra = n.voice === 3 || n.voice === 4 ? 2 : undefined
    if (low) lower.push(inVoice(n, extra))
    else upper.push(inVoice(n, extra))
  }
  return [upper, lower]
}

function byPitch(notes: readonly PlacedNote[]): readonly [PlacedNote[], PlacedNote[]] {
  const upper: PlacedNote[] = []
  const lower: PlacedNote[] = []
  const starts = new Map<number, PlacedNote[]>()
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
    ? (choirPairOf(staff.name) ?? (singTogether(staff) ? BY_ORDER[order] : undefined))
    : staff.notes.some((n) => n.voice !== undefined) || struckTogether(staff)
      ? choirPairOf(staff.name)
      : undefined

const sharedNames = (name: StaffName | undefined): readonly StaffName[] => {
  if (name === undefined) return []
  if (typeof name === 'string') return name.split(', ')
  const en = name.en.split(', ')
  const ru = name.ru.split(', ')
  return en.length === ru.length ? en.map((each, at) => ({ en: each, ru: ru[at] ?? each })) : [name]
}

export function sungName(
  name: string | undefined,
  voices: readonly NoteVoice[] | undefined,
): string | undefined {
  const [voice, more] = voices ?? []
  if (name === undefined || voice === undefined || more !== undefined) return name
  const names = name.split(', ')
  return names.length > 1 ? (names[voice - 1] ?? name) : name
}

const clip = (text: string) => text.slice(0, STAFF_NAME_MAX)

function joinedName(names: readonly StaffName[]): StaffName {
  if (names.every((name) => typeof name === 'string')) return clip(names.join(', '))
  const said = (lang: 'en' | 'ru') =>
    clip(names.map((name) => (typeof name === 'string' ? name : name[lang])).join(', '))
  return { en: said('en'), ru: said('ru') }
}

const otherVoice = (at: number): OtherVoice | undefined => {
  const voice = NOTE_VOICES[at]
  return voice === undefined || voice === 1 ? undefined : voice
}

interface OpenedStaff extends Pick<DraftStaff, 'name' | 'clef' | 'notes'> {
  readonly voices: readonly (OtherVoice | undefined)[]
}

function openedByName(staff: DraftStaff): readonly OpenedStaff[] | undefined {
  const names = sharedNames(staff.name)
  const sung = names.map((name) => choirVoiceOf(name))
  if (names.length < 2 || names.length > NOTE_VOICES.length) return undefined
  if (!staff.notes.some((n) => n.voice !== undefined)) return undefined
  return names.flatMap((name, at) => {
    const voice = sung[at]
    const own = otherVoice(at)
    return voice
      ? [
          {
            name,
            clef: CHOIR_STAFF[voice].clef,
            voices: [own],
            notes: staff.notes.filter((n) => n.voice === own).map((n) => inVoice(n, undefined)),
          },
        ]
      : []
  })
}

function openedAsPair(staff: DraftStaff, order: number): readonly OpenedStaff[] | undefined {
  const pair = pairOf(staff, order)
  if (!pair) return undefined
  const voiced = staff.notes.some((n) => n.voice !== undefined)
  const [upper, lower] = voiced ? byVoices(staff.notes) : byPitch(staff.notes)
  return [
    { ...CHOIR_STAFF[pair[0]], notes: upper, voices: [undefined, 3] },
    { ...CHOIR_STAFF[pair[1]], notes: lower, voices: voiced ? [2, 4] : [] },
  ]
}

interface Opened {
  readonly draft: Draft
  readonly groups: readonly (readonly number[])[]
}

function opened(draft: Draft): Opened | undefined {
  const split = new Map<number, readonly OpenedStaff[]>()
  draft.staves.forEach((staff, place) => {
    const named = openedByName(staff)
    const staves =
      named && named.length === sharedNames(staff.name).length
        ? named
        : openedAsPair(staff, split.size)
    if (staves) split.set(place, staves)
  })
  if (split.size === 0) return undefined
  const placeOf = (place: number) =>
    draft.staves
      .slice(0, place)
      .reduce((at, _staff, before) => at + (split.get(before)?.length ?? 1), 0)
  const staves = draft.staves.flatMap((staff, place): DraftStaff[] => {
    const { name: _name, clef: _clef, notes: _notes, ...rest } = staff
    return split.get(place)?.map(({ voices: _voices, ...own }) => ({ ...rest, ...own })) ?? [staff]
  })
  const moved = restaffed(draft, (place) => (split.has(place) ? null : placeOf(place)))
  const kept = restaffed(draft, placeOf, ({ place, voice }) => {
    const into = split.get(place)
    if (!into) return { place: placeOf(place), voice }
    const own = otherVoice(voice - 1)
    const at = into.findIndex(({ voices }) => voices.includes(own))
    if (at < 0) return null
    return { place: placeOf(place) + at, voice: into[at]?.voices.indexOf(own) === 1 ? 2 : 1 }
  })
  const opening = <
    Mark extends { readonly layer: DraftSpan['layer']; readonly voice?: OtherVoice },
  >(
    mark: Mark,
  ): { readonly layer: SingleStaff; readonly voice: OtherVoice | undefined } | undefined => {
    const place = isSingleStaff(mark.layer) ? staffPlace(mark.layer) : undefined
    const into = place === undefined ? undefined : split.get(place)
    if (place === undefined || !into) return undefined
    const at = Math.max(
      0,
      into.findIndex(({ voices }) => voices.includes(mark.voice)),
    )
    const extra = into[at]?.voices.indexOf(mark.voice) === 1 ? 2 : undefined
    return { layer: singleStaff(placeOf(place) + at), voice: extra }
  }
  const next: Draft = {
    ...kept,
    sections: moved.sections,
    staves,
    spans: draft.spans.flatMap((span, at): DraftSpan[] => {
      const to = opening(span)
      if (!to) return [kept.spans[at] ?? span]
      const end = opening({ layer: span.layer, ...voiceField(endVoiceOf(span)) }) ?? to
      if (end.layer !== to.layer) return []
      const own = {
        ...unvoiced(spanOf(span)),
        ...(to.voice === undefined ? {} : { voice: to.voice }),
        layer: to.layer,
      }
      return own.kind !== 'hairpin' && end.voice !== to.voice
        ? [{ ...own, endVoice: end.voice ?? 1 }]
        : [own]
    }),
    rests: draft.rests.map((rest, at) => {
      const to = opening(rest)
      if (!to) return kept.rests[at] ?? rest
      const { voice: _was, ...own } = rest
      return { ...own, ...(to.voice === undefined ? {} : { voice: to.voice }), layer: to.layer }
    }),
    lyricsOn: typeof draft.lyricsOn === 'number' ? placeOf(draft.lyricsOn) : draft.lyricsOn,
  }
  const groups = [...split].map(([place, into]) => into.map((_, at) => placeOf(place) + at))
  return { draft: next, groups }
}

const inBothLanguages = (staff: DraftStaff): DraftStaff => {
  const said = Object.values(CHOIR_STAFF).find(({ name }) => name.en === staff.name)
  return said ? { ...staff, name: said.name } : staff
}

export function choirSplit(draft: Draft): Draft {
  const split = opened(draft)?.draft
  if (!split) return draft
  const { layouts } = split
  return {
    ...split,
    staves: split.staves.map(inBothLanguages),
    layouts: withLayoutFormat(layouts, 'score', { ...layouts.score, condense: true }),
  }
}

const words = (n: PlacedNote) => JSON.stringify(n.lyrics ?? null)

function withoutSharedWords(notes: readonly PlacedNote[]): readonly PlacedNote[] {
  return notes.map((n) => {
    const shared =
      n.lyrics !== undefined &&
      notes.some(
        (other) =>
          other.startTick === n.startTick &&
          (other.voice ?? 1) > (n.voice ?? 1) &&
          words(other) === words(n),
      )
    if (!shared) return n
    const { lyrics: _shared, ...rest } = n
    return rest
  })
}

function withSharedWords({ draft, groups }: Opened): Draft {
  const staves = draft.staves.map((staff, place): DraftStaff => {
    const others = groups.find((group) => group.includes(place))
    if (!others) return staff
    const layer = singleStaff(place)
    const slurs = draft.spans.filter((span) => span.kind === 'slur' && span.layer === layer)
    const held = (n: PlacedNote) =>
      slurs.some((slur) => slur.from < n.startTick && n.startTick <= slur.to)
    const taken = new Set(staff.notes.flatMap((n) => (n.lyrics !== undefined ? [n.startTick] : [])))
    return {
      ...staff,
      notes: staff.notes.map((n) => {
        if (taken.has(n.startTick) || held(n)) return n
        const said = others
          .flatMap((other) => draft.staves[other]?.notes ?? [])
          .find((other) => other.startTick === n.startTick && other.lyrics !== undefined)
        if (!said?.lyrics) return n
        taken.add(n.startTick)
        return { ...n, lyrics: said.lyrics }
      }),
    }
  })
  return { ...draft, staves }
}

const withoutCondensing = (draft: Draft): Draft => {
  const { condense: _condense, condenseGroups: _groups, ...score } = draft.layouts.score ?? {}
  return { ...draft, layouts: withLayoutFormat(draft.layouts, 'score', score) }
}

const singer = (id: PlayerId, name: StaffName | undefined, place: number): Player => ({
  id,
  ...(name === undefined ? {} : { name }),
  kind: 'section',
  instruments: [{ instrument: 'voice', staves: [singleStaff(place)] }],
})

function withSingers({ draft, groups }: Opened): Draft {
  const before = playersOf(draft)
  const joined = groupsOf(draft)
  const ids = new Set(before.map((player) => player.id))
  const freshId = (): PlayerId => {
    for (let at = 0; ; at += 1) {
      const id: PlayerId = `voice${at}`
      if (ids.has(id)) continue
      ids.add(id)
      return id
    }
  }
  const singers = groups.map((group) => {
    const staves = new Set<StaffId>(group.map((place) => singleStaff(place)))
    const was = before.find((player) => playerStaves(player).some((staff) => staves.has(staff)))
    return {
      was: before
        .filter((player) => playerStaves(player).every((staff) => staves.has(staff)))
        .map((player) => player.id),
      now: group.map((place, at) => ({
        ...singer(at === 0 && was ? was.id : freshId(), draft.staves[place]?.name, place),
        ...(at === 0 && was?.chords ? { chords: true as const } : {}),
      })),
    }
  })
  const gone = new Set(singers.flatMap(({ was }) => was))
  const now = singers.flatMap(({ now }) => now)
  const sung = joined.find((group) => group.choir)
  const choir: PlayerGroup = {
    ...sung,
    id: sung?.id ?? 'choir',
    players: [
      ...(sung?.players.filter((id) => !gone.has(id)) ?? []),
      ...now.map((player) => player.id),
    ],
    choir: true,
  }
  const others = joined
    .filter((group) => group.id !== choir.id)
    .map((group) => ({ ...group, players: group.players.filter((id) => !gone.has(id)) }))
    .filter((group) => group.players.length > 0)
  return {
    ...draft,
    players: [...before.filter((player) => !gone.has(player.id)), ...now],
    groups: [choir, ...others],
  }
}

export function openedScore(draft: Draft): Draft {
  const split = opened(draft)
  if (!split) return draft
  return withoutCondensing(withSingers({ ...split, draft: withSharedWords(split) }))
}

function mergeable(draft: Draft, group: readonly number[]): boolean {
  const staves = group.flatMap((place) => draft.staves[place] ?? [])
  return (
    staves.length >= 2 &&
    staves.length <= NOTE_VOICES.length &&
    new Set(staves.map((staff) => staff.transposition ?? 0)).size === 1 &&
    staves.every((staff) => staff.notes.every((n) => n.voice === undefined))
  )
}

export function closedScore(draft: Draft): Draft {
  const groups = layoutOf(draft, 'closed')
    .condensed.map((group) => group.filter(isSingleStaff).map(staffPlace))
    .filter((group) => mergeable(draft, group))
  if (groups.length === 0) return draft
  const into = new Map(
    groups.flatMap(([first = 0, ...others]) =>
      others.map((place, at) => [place, { first, voice: otherVoice(at + 1) }] as const),
    ),
  )
  const placeOf = (place: number) => place - [...into.keys()].filter((gone) => gone < place).length
  const merged = new Map(
    groups.map((group) => {
      const staves = group.flatMap((place) => draft.staves[place] ?? [])
      const clefs = new Set(staves.map((staff) => staff.clef))
      return [
        group[0] ?? 0,
        {
          name: joinedName(staves.flatMap((staff) => staff.name ?? [])),
          clefFrom: (clefs.size > 1 ? group.at(-1) : group[0]) ?? 0,
          notes: group.flatMap(
            (place, at) => draft.staves[place]?.notes.map((n) => inVoice(n, otherVoice(at))) ?? [],
          ),
        },
      ]
    }),
  )
  const cast = { ...draft, players: playersOf(draft), groups: groupsOf(draft) }
  const kept = restaffed(
    cast,
    (place) => (into.has(place) ? null : placeOf(place)),
    ({ place, voice }) => {
      const to = into.get(place)
      return to
        ? { place: placeOf(to.first), voice: to.voice ?? 1 }
        : { place: placeOf(place), voice }
    },
  )
  const clefs = restaffed(draft, (place) => {
    const [first] = [...merged].find(([, { clefFrom }]) => clefFrom === place) ?? []
    if (first !== undefined) return placeOf(first)
    return into.has(place) || merged.has(place) ? null : placeOf(place)
  })
  const voiceAt = (layer: DraftSpan['layer']) =>
    isSingleStaff(layer) ? into.get(staffPlace(layer)) : undefined
  const movedLayer = (layer: DraftSpan['layer']) =>
    isSingleStaff(layer) ? singleStaff(placeOf(staffPlace(layer))) : layer
  const named = (players: readonly Player[]) =>
    players.map((player) => {
      const place = [...merged.keys()].find((each) =>
        playerStaves(player).includes(singleStaff(placeOf(each))),
      )
      const name = place === undefined ? undefined : merged.get(place)?.name
      if (name === undefined) return player
      const { short: _short, ...rest } = player
      return { ...rest, name }
    })
  return withoutCondensing({
    ...kept,
    ...(kept.players ? { players: named(kept.players) } : {}),
    sections: clefs.sections,
    staves: draft.staves.flatMap((staff, place) => {
      if (into.has(place)) return []
      const own = merged.get(place)
      if (!own) return [staff]
      return [
        {
          ...staff,
          name: own.name,
          clef: draft.staves[own.clefFrom]?.clef ?? staff.clef,
          notes: withoutSharedWords(own.notes).toSorted(byTime),
        },
      ]
    }),
    spans: draft.spans.flatMap((span): DraftSpan[] => {
      const to = voiceAt(span.layer)
      if (!to) return [{ ...span, layer: movedLayer(span.layer) }]
      if (endStaffOf(span)) return []
      return [
        {
          ...unvoiced(spanOf(span)),
          ...(to.voice === undefined ? {} : { voice: to.voice }),
          layer: singleStaff(placeOf(to.first)),
        },
      ]
    }),
    rests: draft.rests.map((rest) => {
      const to = voiceAt(rest.layer)
      if (!to) return { ...rest, layer: movedLayer(rest.layer) }
      return {
        ...rest,
        ...(to.voice === undefined ? {} : { voice: to.voice }),
        layer: singleStaff(placeOf(to.first)),
      }
    }),
    lyricsOn:
      typeof draft.lyricsOn === 'number'
        ? placeOf(into.get(draft.lyricsOn)?.first ?? draft.lyricsOn)
        : draft.lyricsOn,
  })
}
