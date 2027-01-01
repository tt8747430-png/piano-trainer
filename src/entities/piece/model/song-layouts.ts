import { isLocalText } from '@/shared/i18n'
import { isRecord } from '@/shared/lib'
import { NOTE_VOICES, type NoteVoice } from '@piano/music'
import type { StaffBracket, Syncopations } from '@piano/music/notation'
import {
  isSingleStaff,
  isStaffId,
  staffPlace,
  type Cue,
  type DividedStaff,
  type NamedCue,
  type NotationLayout,
  type SwitchingPlayer,
  type SingleStaff,
  type StaffId,
  type VoiceStems,
} from '@piano/music/notation'
import {
  formatDrawn,
  fullLayout,
  isPlayerId,
  savedLayout,
  type CondenseGroups,
  type FullLayout,
  type LayoutFormat,
  type LayoutKind,
  type NotationRules,
  type VoiceRests,
  type VoicesShown,
} from './piece-layout'
import { unnamedStaff } from './unnamed-staff'
import { castStaves, choirVoiceOf, groupsOf, playersOf, type Cast } from './players'
import {
  ownStavesOf,
  playerStaves,
  type CustomLayout,
  type Instrument,
  type Player,
  type PlayerId,
  type SongLayouts,
  type StaffName,
} from './types'

export type LayoutRef =
  'score' | 'closed' | 'open' | `part:${string}` | `custom:${string}` | `staff:${string}`

const staffRef = (staff: StaffId, voice?: NoteVoice): LayoutRef =>
  voice === undefined ? `staff:${staff}` : `staff:${staff}:${voice}`

export function staffOfRef(
  ref: string,
): { readonly staff: StaffId; readonly voice?: NoteVoice } | undefined {
  const [kind, staff, said, more] = ref.split(':')
  if (kind !== 'staff' || !isStaffId(staff) || more !== undefined) return undefined
  if (said === undefined) return { staff }
  const voice = NOTE_VOICES.find((each) => String(each) === said)
  return voice === undefined ? undefined : { staff, voice }
}

export const partRef = (player: PlayerId): LayoutRef => `part:${player}`

export const isLayoutRef = (value: unknown): value is LayoutRef =>
  value === 'score' ||
  value === 'closed' ||
  value === 'open' ||
  (typeof value === 'string' && staffOfRef(value) !== undefined) ||
  (typeof value === 'string' &&
    /^(part|custom):/.test(value) &&
    isPlayerId(value.slice(value.indexOf(':') + 1)))

export interface LaidOut extends Cast {
  readonly layouts?: SongLayouts
  readonly notation?: NotationRules
  readonly flow?: { readonly players?: readonly PlayerId[] }
}

const playingIn = (music: LaidOut, players: readonly Player[]): readonly Player[] => {
  const playing = music.flow?.players
  const kept = playing ? players.filter((player) => playing.includes(player.id)) : players
  return kept.length > 0 ? kept : players
}

export interface ResolvedLayout {
  readonly ref: LayoutRef
  readonly kind: LayoutKind
  readonly name?: StaffName
  readonly players: readonly Player[]
  readonly staves: readonly StaffId[]
  readonly staffNames: readonly (StaffName | undefined)[]
  readonly format: LayoutFormat | undefined
  readonly full: FullLayout
  readonly condensed: readonly (readonly StaffId[])[]
  readonly brackets: readonly StaffBracket[]
  readonly chords: boolean
  readonly voices?: VoicesShown
  readonly stems?: VoiceStems
  readonly voiceRests?: VoiceRests
  readonly syncopations?: Syncopations
}

const CUSTOM_MAX = 16
const CUSTOM_NAME_MAX = 60

const customName = (text: string): string | undefined => {
  const name = text.trim().slice(0, CUSTOM_NAME_MAX)
  return name === '' ? undefined : name
}

function savedCustomName(saved: unknown): StaffName | undefined {
  if (typeof saved === 'string') return customName(saved)
  if (!isLocalText(saved)) return undefined
  const en = customName(saved.en)
  const ru = customName(saved.ru)
  return en && ru ? { en, ru } : undefined
}

const nameTexts = (name: StaffName): readonly string[] =>
  typeof name === 'string' ? [name] : [name.en, name.ru]

export function savedSongLayouts(saved: unknown): SongLayouts | undefined {
  if (!isRecord(saved)) return undefined
  const score = savedLayout(saved.score)
  const parts: Record<PlayerId, LayoutFormat> = {}
  if (isRecord(saved.parts))
    for (const [id, format] of Object.entries(saved.parts)) {
      const read = isPlayerId(id) ? savedLayout(format, 'part') : undefined
      if (read) parts[id] = read
    }
  const ids = new Set<string>()
  const custom = (Array.isArray(saved.custom) ? saved.custom : [])
    .slice(0, CUSTOM_MAX)
    .flatMap((each): CustomLayout[] => {
      if (!isRecord(each) || !isPlayerId(each.id) || ids.has(each.id)) return []
      if (!Array.isArray(each.players)) return []
      const name = savedCustomName(each.name)
      const players = [...new Set(each.players.filter(isPlayerId))]
      if (name === undefined) return []
      ids.add(each.id)
      const format = savedLayout(each.format)
      return [{ id: each.id, name, players, ...(format ? { format } : {}) }]
    })
  const layouts: SongLayouts = {
    ...(score ? { score } : {}),
    ...(Object.keys(parts).length > 0 ? { parts } : {}),
    ...(custom.length > 0 ? { custom } : {}),
  }
  return Object.keys(layouts).length > 0 ? layouts : undefined
}

const soleStaff = (player: Player): StaffId | undefined => {
  const [only, more] = playerStaves(player)
  return only !== undefined && more === undefined && isSingleStaff(only) ? only : undefined
}

const isWoman = (player: Player) => {
  const voice = choirVoiceOf(player.name)
  return voice === 'soprano' || voice === 'alto'
}

function choirStaves(singers: readonly Player[]): PlayerId[][] {
  const women = singers.filter(isWoman)
  const men = singers.filter((player) => !isWoman(player))
  const half = Math.ceil(singers.length / 2)
  const mixed = women.length > 0 && men.length > 0
  const staves = mixed
    ? [women, men]
    : singers.length === 2
      ? [singers]
      : [singers.slice(0, half), singers.slice(half)]
  return staves
    .filter((staff) => staff.length >= 2)
    .map((staff) => staff.map((player) => player.id))
}

export function condenseGroupsOf(music: LaidOut, format: LayoutFormat | undefined): CondenseGroups {
  if (format?.condenseGroups) return format.condenseGroups
  const players = playersOf(music)
  return groupsOf(music)
    .filter((group) => group.choir)
    .flatMap((group) =>
      choirStaves(
        players.filter(
          (player) =>
            group.players.includes(player.id) &&
            choirVoiceOf(player.name) !== undefined &&
            soleStaff(player) !== undefined,
        ),
      ),
    )
}

function condensedStaves(
  music: LaidOut,
  players: readonly Player[],
  format: LayoutFormat | undefined,
  kind: LayoutKind,
): (readonly StaffId[])[] {
  if (kind === 'part') return []
  if (format?.condense !== true) return []
  const shown = new Set(players.map((player) => player.id))
  const byId = new Map(players.map((player) => [player.id, player]))
  return condenseGroupsOf(music, format).flatMap((group) => {
    const staves = group.flatMap((id) => {
      const player = byId.get(id)
      const staff = player && shown.has(id) ? soleStaff(player) : undefined
      return staff ? [staff] : []
    })
    return staves.length >= 2 ? [staves] : []
  })
}

function scopeOf(
  music: LaidOut,
  ref: LayoutRef,
): {
  kind: LayoutKind
  players: readonly Player[]
  format?: LayoutFormat | undefined
  name?: StaffName
  only?: ReturnType<typeof staffOfRef>
} {
  const players = playersOf(music)
  const score = music.layouts?.score
  if (ref === 'closed' || ref === 'open')
    return { kind: 'score', players, format: { ...score, condense: ref === 'closed' } }
  const only = staffOfRef(ref)
  const holder = only && players.find((each) => playerStaves(each).includes(only.staff))
  if (only && holder)
    return { kind: 'part', players: [holder], only, format: formatDrawn(score, 'part') }
  if (ref.startsWith('part:')) {
    const id = ref.slice('part:'.length)
    const player = players.find((each) => each.id === id)
    if (player)
      return {
        kind: 'part',
        players: [player],
        format: formatDrawn(music.layouts?.parts?.[id], 'part'),
      }
  }
  if (ref.startsWith('custom:')) {
    const id = ref.slice('custom:'.length)
    const custom = music.layouts?.custom?.find((each) => each.id === id)
    const chosen = players.filter((player) => custom?.players.includes(player.id))
    if (custom && chosen.length > 0)
      return {
        kind: 'custom',
        players: chosen,
        name: custom.name,
        ...(custom.format ? { format: custom.format } : {}),
      }
  }
  return {
    kind: 'score',
    players,
    ...(music.layouts?.score ? { format: music.layouts.score } : {}),
  }
}

export function bracketsOf(cast: Cast): readonly StaffBracket[] {
  const players = playersOf(cast)
  return groupsOf(cast).flatMap((group) => {
    const members = players.filter((player) => group.players.includes(player.id))
    const staves = singleStavesOf(members.flatMap(playerStaves))
    return staves.length > 1
      ? [{ staves, ...(group.choir ? {} : { barlinesJoined: true as const }) }]
      : []
  })
}

export function layoutOf(music: LaidOut, ref: LayoutRef = 'score'): ResolvedLayout {
  const scoped = scopeOf(music, ref)
  const scope = { ...scoped, players: playingIn(music, scoped.players) }
  const all = castStaves(music)
  const { only } = scope
  const staves = all.filter((staff) =>
    only ? staff === only.staff : scope.players.some((each) => playerStaves(each).includes(staff)),
  )
  const voices = only?.voice ? { [only.staff]: [only.voice] } : scope.format?.voices
  return {
    ref: scope.kind === 'score' && ref !== 'closed' && ref !== 'open' ? 'score' : ref,
    kind: scope.kind,
    ...(scope.name === undefined ? {} : { name: scope.name }),
    players: scope.players,
    staves,
    staffNames: (music.staves ?? []).map((staff) => staff.name),
    format: scope.format,
    full: fullLayout(scope.format),
    condensed: condensedStaves(music, scope.players, scope.format, scope.kind),
    brackets: bracketsOf(music),
    chords: scope.kind !== 'part' || scope.players.some((player) => player.chords),
    ...(voices ? { voices } : {}),
    ...(music.notation?.voiceStems ? { stems: music.notation.voiceStems } : {}),
    ...(music.notation?.voiceRests ? { voiceRests: music.notation.voiceRests } : {}),
    ...(music.notation?.syncopations ? { syncopations: music.notation.syncopations } : {}),
  }
}

export const layoutRefs = (music: LaidOut, empty = false): readonly LayoutRef[] => [
  'score',
  ...playersOf(music).map((player) => partRef(player.id)),
  ...(music.layouts?.custom ?? [])
    .filter((custom) => empty || custom.players.length > 0)
    .map((custom): LayoutRef => `custom:${custom.id}`),
]

export function viewRefs(music: LaidOut, voices: VoicesShown = {}): readonly LayoutRef[] {
  const players = playersOf(music)
  const score = music.layouts?.score
  const choir = condenseGroupsOf(music, score).length > 0
  const alone = players.length < 2
  const parts = players.flatMap((player) => {
    const staves = ownStavesOf(player)
    const each = staves.flatMap((staff) => [
      ...(alone && staves.length > 1 ? [staffRef(staff)] : []),
      ...(alone || isSingleStaff(staff) ? (voices[staff] ?? []) : []).map((voice) =>
        staffRef(staff, voice),
      ),
    ])
    return alone ? each : [partRef(player.id), ...each]
  })
  return [
    'score',
    ...(choir ? [score?.condense === true ? ('open' as const) : ('closed' as const)] : []),
    ...parts,
    ...layoutRefs(music).filter((ref) => ref.startsWith('custom:')),
  ]
}

export type CustomLayoutEdit =
  | {
      readonly kind: 'add'
      readonly name: string
      readonly players?: readonly PlayerId[]
      readonly format?: LayoutFormat
    }
  | { readonly kind: 'rename'; readonly id: string; readonly name: string }
  | { readonly kind: 'players'; readonly id: string; readonly players: readonly PlayerId[] }
  | { readonly kind: 'remove'; readonly id: string }

export function newCustomId(layouts: SongLayouts | undefined): string {
  const taken = new Set((layouts?.custom ?? []).map((custom) => custom.id))
  let at = 1
  while (taken.has(`c${at}`)) at += 1
  return `c${at}`
}

export function newCustomName(layouts: SongLayouts | undefined, base: string): string {
  const taken = new Set((layouts?.custom ?? []).flatMap((custom) => nameTexts(custom.name)))
  if (!taken.has(base)) return base
  let at = 2
  while (taken.has(`${base} ${at}`)) at += 1
  return `${base} ${at}`
}

export function withCustomLayout(
  layouts: SongLayouts | undefined,
  edit: CustomLayoutEdit,
): SongLayouts {
  const all = layouts ?? {}
  const custom = all.custom ?? []
  if (edit.kind === 'add') {
    if (custom.length >= CUSTOM_MAX) return all
    const name = edit.name.trim().slice(0, CUSTOM_NAME_MAX)
    const players = [...new Set(edit.players ?? [])]
    const format = edit.format && savedLayout(edit.format, 'custom')
    const added: CustomLayout = {
      id: newCustomId(all),
      name,
      players,
      ...(format ? { format } : {}),
    }
    return { ...all, custom: [...custom, added] }
  }
  if (edit.kind === 'remove')
    return withoutEmpty({ ...all, custom: custom.filter((each) => each.id !== edit.id) })
  if (edit.kind === 'rename') {
    const name = edit.name.trim().slice(0, CUSTOM_NAME_MAX)
    if (name === '') return all
    return {
      ...all,
      custom: custom.map((each) => (each.id === edit.id ? { ...each, name } : each)),
    }
  }
  const players = [...new Set(edit.players)]
  return {
    ...all,
    custom: custom.map((each) => (each.id === edit.id ? { ...each, players } : each)),
  }
}

function withoutEmpty(layouts: SongLayouts): SongLayouts {
  const { score, parts, custom } = layouts
  return {
    ...(score && Object.keys(score).length > 0 ? { score } : {}),
    ...(parts && Object.keys(parts).length > 0 ? { parts } : {}),
    ...(custom && custom.length > 0 ? { custom } : {}),
  }
}

export const layoutsKept = (layouts: SongLayouts): SongLayouts | undefined => {
  const kept = withoutEmpty(layouts)
  return Object.keys(kept).length > 0 ? kept : undefined
}

export const formatKindOf = (ref: LayoutRef): LayoutKind =>
  ref.startsWith('part:') ? 'part' : ref.startsWith('custom:') ? 'custom' : 'score'

export function formatOf(
  layouts: SongLayouts | undefined,
  ref: LayoutRef,
): LayoutFormat | undefined {
  const kind = formatKindOf(ref)
  if (kind === 'score') return layouts?.score
  return kind === 'part'
    ? layouts?.parts?.[ref.slice('part:'.length)]
    : layouts?.custom?.find((custom) => `custom:${custom.id}` === ref)?.format
}

export const formatShown = (
  layouts: SongLayouts | undefined,
  ref: LayoutRef,
): LayoutFormat | undefined =>
  formatDrawn(formatOf(layouts, ref), staffOfRef(ref) ? 'part' : formatKindOf(ref))

export function withLayoutFormat(
  layouts: SongLayouts | undefined,
  ref: LayoutRef,
  format: LayoutFormat | undefined,
): SongLayouts {
  const all = layouts ?? {}
  const kind = formatKindOf(ref)
  if (kind === 'score') {
    const { score: _was, ...rest } = all
    return withoutEmpty(format ? { ...rest, score: format } : rest)
  }
  if (kind === 'part') {
    const id = ref.slice('part:'.length)
    const { [id]: _was, ...others } = all.parts ?? {}
    return withoutEmpty({ ...all, parts: format ? { ...others, [id]: format } : others })
  }
  const id = ref.slice('custom:'.length)
  return withoutEmpty({
    ...all,
    custom: (all.custom ?? []).map((custom) => {
      if (custom.id !== id) return custom
      const { format: _was, ...rest } = custom
      return format ? { ...rest, format } : rest
    }),
  })
}

const singleStavesOf = (staves: readonly StaffId[]): SingleStaff[] => staves.filter(isSingleStaff)

export interface LayoutWords {
  readonly name: (name: StaffName) => string
  readonly kind: (instrument: Instrument) => string
  readonly to: (name: string) => string
  readonly divisi: string
  readonly unison: string
}

function switchingOf(layout: ResolvedLayout, words: LayoutWords): SwitchingPlayer[] {
  if (layout.full.instrumentChanges !== 'allow') return []
  return layout.players.flatMap((player) => {
    if (player.instruments.length < 2) return []
    const instruments = player.instruments.map((instrument) => {
      const [first] = instrument.staves
      const own =
        instrument.name ??
        (first !== undefined && isSingleStaff(first)
          ? layout.staffNames[staffPlace(first)]
          : undefined)
      const name = own === undefined ? words.kind(instrument.instrument) : words.name(own)
      return { staves: singleStavesOf(instrument.staves), name, warning: words.to(name) }
    })
    return instruments.every(
      (each, at) => each.staves.length === player.instruments[at]?.staves.length,
    )
      ? [{ instruments }]
      : []
  })
}

const dividedOf = (layout: ResolvedLayout): DividedStaff[] =>
  layout.players.flatMap((player) =>
    player.instruments.flatMap((instrument) => {
      const [staff, more] = instrument.staves
      return instrument.divisi && staff !== undefined && more === undefined && isSingleStaff(staff)
        ? [{ staff, staves: instrument.divisi.staves, changes: instrument.divisi.changes }]
        : []
    }),
  )

function namedCue(cue: Cue, layout: ResolvedLayout, words: LayoutWords | undefined): NamedCue {
  const place = staffPlace(cue.from)
  return words ? { ...cue, name: words.name(layout.staffNames[place] ?? unnamedStaff(place)) } : cue
}

function namedPiano(layout: ResolvedLayout, words: LayoutWords) {
  const name = layout.players.find((player) => playerStaves(player).includes('treble'))?.name
  return name === undefined ? {} : { pianoName: words.name(name) }
}

export const notationLayoutOf = (layout: ResolvedLayout, words?: LayoutWords): NotationLayout => ({
  staves: layout.staves,
  pitch: layout.full.pitch,
  multiRests: layout.full.multiRests,
  ...(layout.kind === 'part' ? { evenlySpaced: true } : {}),
  chords: layout.chords,
  ...(layout.full.answers === 'hidden' ? { answersHidden: true } : {}),
  condensed: layout.condensed.map(singleStavesOf),
  ...(layout.brackets.length > 0 ? { brackets: layout.brackets } : {}),
  ...(words
    ? {
        switching: switchingOf(layout, words),
        divided: dividedOf(layout),
        divisiWords: { divisi: words.divisi, unison: words.unison },
      }
    : {}),
  ...(layout.kind === 'part' && layout.format?.cues
    ? { cues: layout.format.cues.map((cue) => namedCue(cue, layout, words)) }
    : {}),
  ...(layout.voices ? { voices: layout.voices } : {}),
  ...(layout.stems ? { stems: layout.stems } : {}),
  ...(layout.voiceRests ? { voiceRests: layout.voiceRests } : {}),
  ...(layout.syncopations ? { syncopations: layout.syncopations } : {}),
  ...(layout.format?.moves ? { moves: layout.format.moves } : {}),
  ...(words ? namedPiano(layout, words) : {}),
})

export const houseStyleOf = (music: {
  readonly layouts?: SongLayouts
  readonly notation?: NotationRules
}): { readonly format: LayoutFormat; readonly notation: NotationRules } => {
  const { moves: _moves, ...format } = music.layouts?.score ?? {}
  return { format, notation: music.notation ?? {} }
}

export function stavesOutside(music: LaidOut, ref: LayoutRef): readonly StaffId[] | undefined {
  if (ref === 'closed' || ref === 'open' || staffOfRef(ref)?.voice !== undefined) return undefined
  const { staves } = layoutOf(music, ref)
  return castStaves(music).filter((staff) => !staves.includes(staff))
}
