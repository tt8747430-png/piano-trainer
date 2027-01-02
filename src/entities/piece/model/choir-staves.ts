import type { PlacedNote } from '@piano/music/arrangement'
import type { LocalText } from '@piano/ui/lib'
import {
  NOTE_VOICES,
  voiceField,
  voiceOf,
  type Clef,
  type NoteLyrics,
  type NoteVoice,
  type Tick,
} from '@piano/music'
import { isSingleStaff, singleStaff, staffPlace, type StaffId } from '@piano/music/notation'
import { byTime, type Draft, type DraftStaff } from './draft'
import { movementsRestaffed, notesElsewhere } from './movement-staves'
import {
  choirPairOf,
  choirVoiceOf,
  freshPlayerIds,
  groupsOf,
  playersOf,
  type ChoirVoice,
} from './players'
import { recastLayouts } from './recast-layouts'
import { restaffed, sectionsRestaffed, voicesIn, withPianoAt, type VoicePlaceOf } from './restaff'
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

const soundingTicks = (notes: readonly PlacedNote[]): number =>
  notes.reduce((ticks, n) => ticks + n.durationTicks, 0)

const singTogether = (staff: DraftStaff): boolean => {
  const lower = soundingTicks(staff.notes.filter((n) => n.voice === 2))
  const upper = soundingTicks(staff.notes.filter((n) => n.voice === undefined))
  return lower * 2 >= upper && upper * 2 >= lower
}

function inVoice(n: PlacedNote, voice: NoteVoice): PlacedNote {
  const { voice: _was, ...rest } = n
  return { ...rest, ...voiceField(voice) }
}

function byPitch(notes: readonly PlacedNote[]): readonly [PlacedNote[], PlacedNote[]] {
  const upper: PlacedNote[] = []
  const lower: PlacedNote[] = []
  const starts = new Map<number, PlacedNote[]>()
  for (const n of notes) {
    const struck = starts.get(n.startTick)
    if (struck) struck.push(n)
    else starts.set(n.startTick, [n])
  }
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

const namesItsVoices = (names: readonly StaffName[]) =>
  names.length >= 2 && names.every((name) => choirVoiceOf(name) !== undefined)

const pairOf = (staff: DraftStaff, order: number): readonly [ChoirVoice, ChoirVoice] | undefined =>
  sungApart(staff)
    ? (choirPairOf(staff.name) ??
      (!namesItsVoices(sharedNames(staff.name)) && singTogether(staff)
        ? BY_ORDER[order]
        : undefined))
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

interface VoicesStaff extends Pick<DraftStaff, 'name' | 'clef'> {
  readonly voices: readonly NoteVoice[]
}

function stavesByName(
  staff: DraftStaff,
  used: readonly NoteVoice[],
): readonly VoicesStaff[] | undefined {
  const names = sharedNames(staff.name)
  if (!namesItsVoices(names) || names.length > NOTE_VOICES.length) return undefined
  if (used.some((voice) => voice > names.length)) return undefined
  return names.flatMap((name, at) => {
    const sung = choirVoiceOf(name)
    const voices = NOTE_VOICES.filter((voice) => (voice - 1) % names.length === at)
    return sung ? [{ name, clef: CHOIR_STAFF[sung].clef, voices }] : []
  })
}

function stavesAsPair(staff: DraftStaff, order: number): readonly VoicesStaff[] | undefined {
  const pair = pairOf(staff, order)
  return (
    pair && [
      { ...CHOIR_STAFF[pair[0]], voices: [1, 3] },
      { ...CHOIR_STAFF[pair[1]], voices: [2, 4] },
    ]
  )
}

type Splits = ReadonlyMap<number, readonly VoicesStaff[]>

function splitsOf(draft: Draft): Splits {
  const marked = new Map<string, Set<NoteVoice>>()
  for (const mark of [...draft.rests, ...draft.spans])
    marked.set(mark.layer, new Set([...(marked.get(mark.layer) ?? []), voiceOf(mark)]))
  const splits = new Map<number, readonly VoicesStaff[]>()
  draft.staves.forEach((staff, place) => {
    const sung = voicesIn(staff)
    const used = new Set([...sung, ...(marked.get(singleStaff(place)) ?? [])])
    const staves =
      (sung.length > 1 ? stavesByName(staff, [...used]) : undefined) ??
      stavesAsPair(staff, splits.size)
    if (staves) splits.set(place, staves)
  })
  return splits
}

export const canOpenScore = (draft: Draft): boolean => splitsOf(draft).size > 0

const extraVoice = (at: number): NoteVoice => (at === 1 ? 2 : 1)

function notesApart(
  { notes }: DraftStaff,
  into: readonly VoicesStaff[],
): readonly (readonly PlacedNote[])[] {
  if (!notes.some((n) => n.voice !== undefined)) return byPitch(notes)
  return into.map(({ voices }) =>
    notes.flatMap((n) => {
      const at = voices.indexOf(voiceOf(n))
      return at < 0 ? [] : [inVoice(n, extraVoice(at))]
    }),
  )
}

interface Opened {
  readonly draft: Draft
  readonly groups: readonly (readonly number[])[]
  readonly voicePlaceOf: VoicePlaceOf
}

function opened(draft: Draft, splits: Splits): Opened {
  let added = 0
  const places = draft.staves.map((_staff, place) => {
    const at = place + added
    added += (splits.get(place)?.length ?? 1) - 1
    return at
  })
  const placeOf = (place: number) => places[place] ?? place + added
  const voicePlaceOf: VoicePlaceOf = ({ place, voice }) => {
    const into = splits.get(place)
    if (!into) return { place: placeOf(place), voice }
    const at = into.findIndex(({ voices }) => voices.includes(voice))
    if (at < 0) return null
    return {
      place: placeOf(place) + at,
      voice: extraVoice(into[at]?.voices.indexOf(voice) ?? 0),
    }
  }
  const staves = draft.staves.flatMap((staff, place): DraftStaff[] => {
    const into = splits.get(place)
    if (!into) return [staff]
    const { name: _name, clef: _clef, notes: _notes, ...rest } = staff
    const apart = notesApart(staff, into)
    return into.map(({ name, clef }, at) => ({
      ...rest,
      ...(name === undefined ? {} : { name }),
      clef,
      notes: apart[at] ?? [],
    }))
  })
  const next: Draft = {
    ...restaffed(draft, placeOf, voicePlaceOf),
    sections: sectionsRestaffed(draft.sections, (place) =>
      splits.has(place) ? null : placeOf(place),
    ),
    staves,
    lyricsOn: typeof draft.lyricsOn === 'number' ? placeOf(draft.lyricsOn) : draft.lyricsOn,
  }
  const groups = [...splits].map(([place, into]) => into.map((_, at) => placeOf(place) + at))
  const pianoAt = draft.pianoAt === undefined ? undefined : placeOf(draft.pianoAt)
  return { draft: withPianoAt(next, pianoAt), groups, voicePlaceOf }
}

const inBothLanguages = (staff: DraftStaff): DraftStaff => {
  const said = Object.values(CHOIR_STAFF).find(({ name }) => name.en === staff.name)
  return said ? { ...staff, name: said.name } : staff
}

export function choirSplit(draft: Draft): Draft {
  const splits = splitsOf(draft)
  if (splits.size === 0) return draft
  const { draft: split } = opened(draft, splits)
  const { layouts } = split
  return {
    ...split,
    staves: split.staves.map(inBothLanguages),
    layouts: withLayoutFormat(layouts, 'score', { ...layouts.score, condense: true }),
  }
}

function withoutSharedWords(notes: readonly PlacedNote[]): readonly PlacedNote[] {
  const words = notes.map((n) => n.lyrics && `${n.startTick} ${JSON.stringify(n.lyrics)}`)
  const lowest = new Map<string, NoteVoice>()
  notes.forEach((n, at) => {
    const sung = words[at]
    if (sung && voiceOf(n) > (lowest.get(sung) ?? 0)) lowest.set(sung, voiceOf(n))
  })
  return notes.map((n, at) => {
    const sung = words[at]
    if (!sung || lowest.get(sung) === voiceOf(n)) return n
    const { lyrics: _shared, ...rest } = n
    return rest
  })
}

const wordsByTick = (notes: readonly PlacedNote[]): Map<Tick, NoteLyrics> =>
  new Map(notes.flatMap((n) => (n.lyrics ? [[n.startTick, n.lyrics] as const] : [])))

function withWordsOf(
  notes: readonly PlacedNote[],
  shared: ReadonlyMap<Tick, NoteLyrics>,
): readonly PlacedNote[] {
  const own = wordsByTick(notes)
  let at: Tick = -1
  let heldNotes = 0
  return notes.map((n) => {
    if (n.startTick === at) return n
    at = n.startTick
    const sung = own.get(at) ?? (heldNotes > 0 ? undefined : shared.get(at))
    heldNotes = sung
      ? Math.max(0, ...sung.map((syllable) => syllable?.held ?? 0))
      : Math.max(0, heldNotes - 1)
    return !sung || own.has(at) ? n : { ...n, lyrics: sung }
  })
}

function withSharedWords({ draft, groups }: Opened): Draft {
  const sharedAt = new Map(
    groups.flatMap((group) => {
      const sung = group.flatMap((place) => draft.staves[place]?.notes ?? []).toReversed()
      const shared = wordsByTick(sung)
      return group.map((place) => [place, shared] as const)
    }),
  )
  return {
    ...draft,
    staves: draft.staves.map((staff, place) => {
      const shared = sharedAt.get(place)
      return shared ? { ...staff, notes: withWordsOf(staff.notes, shared) } : staff
    }),
  }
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

function withSingers({ draft, groups }: Pick<Opened, 'draft' | 'groups'>): Draft {
  const before = playersOf(draft)
  const joined = groupsOf(draft)
  const freshId = freshPlayerIds(before)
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
  const splits = splitsOf(draft)
  if (splits.size === 0) return draft
  const split = opened(draft, splits)
  const { voicePlaceOf } = split
  const sung = withSingers({ ...split, draft: withSharedWords(split) })
  const open = withoutCondensing(recastLayouts(draft, sung, voicePlaceOf))
  return movementsRestaffed(draft, open, voicePlaceOf, (movement) =>
    withSharedWords(opened(movement, splits)),
  )
}

const hasOneVoice = (notes: readonly { readonly voice?: NoteVoice }[]): boolean =>
  notes.every((n) => n.voice === undefined)

function mergeable(draft: Draft, group: readonly number[]): boolean {
  const staves = group.flatMap((place) => draft.staves[place] ?? [])
  return (
    staves.length >= 2 &&
    staves.length <= NOTE_VOICES.length &&
    new Set(staves.map((staff) => staff.transposition ?? 0)).size === 1 &&
    staves.every((staff) => hasOneVoice(staff.notes)) &&
    group.every((place) => notesElsewhere(draft, place).every(hasOneVoice))
  )
}

const mergeableGroups = (draft: Draft): readonly (readonly number[])[] =>
  layoutOf(draft, 'closed')
    .condensed.map((group) => group.filter(isSingleStaff).map(staffPlace))
    .filter((group) => mergeable(draft, group))

export const canCloseScore = (draft: Draft): boolean => mergeableGroups(draft).length > 0

function closed(
  draft: Draft,
  groups: readonly (readonly number[])[],
): Pick<Opened, 'draft' | 'voicePlaceOf'> {
  const into = new Map(
    groups.flatMap(([first = 0, ...others]) =>
      others.map((place, at) => [place, { first, voice: NOTE_VOICES[at + 1] ?? 1 }] as const),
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
          notes: staves.flatMap((staff, at) =>
            staff.notes.map((n) => inVoice(n, NOTE_VOICES[at] ?? 1)),
          ),
        },
      ]
    }),
  )
  const voicePlaceOf: VoicePlaceOf = ({ place, voice }) => {
    const to = into.get(place)
    return to ? { place: placeOf(to.first), voice: to.voice } : { place: placeOf(place), voice }
  }
  const kept = restaffed(
    { ...draft, players: playersOf(draft), groups: groupsOf(draft) },
    (place) => (into.has(place) ? null : placeOf(place)),
    voicePlaceOf,
  )
  const sections = sectionsRestaffed(draft.sections, (place) => {
    const [first] = [...merged].find(([, { clefFrom }]) => clefFrom === place) ?? []
    if (first !== undefined) return placeOf(first)
    return into.has(place) || merged.has(place) ? null : placeOf(place)
  })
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
  const next: Draft = {
    ...kept,
    ...(kept.players ? { players: named(kept.players) } : {}),
    sections,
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
    lyricsOn:
      typeof draft.lyricsOn === 'number'
        ? placeOf(into.get(draft.lyricsOn)?.first ?? draft.lyricsOn)
        : draft.lyricsOn,
  }
  const pianoAt = draft.pianoAt === undefined ? undefined : placeOf(draft.pianoAt)
  return { draft: withPianoAt(next, pianoAt), voicePlaceOf }
}

export function closedScore(draft: Draft): Draft {
  const groups = mergeableGroups(draft)
  if (groups.length === 0) return draft
  const { draft: merged, voicePlaceOf } = closed(draft, groups)
  const next = withoutCondensing(recastLayouts(draft, merged, voicePlaceOf))
  return movementsRestaffed(draft, next, voicePlaceOf, (movement) => closed(movement, groups).draft)
}
