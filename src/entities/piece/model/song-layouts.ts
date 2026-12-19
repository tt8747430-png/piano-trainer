import { isLocalText } from '@/shared/i18n'
import { isRecord } from '@/shared/lib'
import type { Syncopations } from '@/shared/lib/notation'
import {
  isSingleStaff,
  staffPlace,
  type DividedStaff,
  type NotationLayout,
  type SwitchingPlayer,
  type SingleStaff,
  type StaffId,
  type VoiceStems,
} from '@/shared/lib/notation'
import {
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
import { castStaves, choirVoiceOf, CHOIR_VOICES, groupsOf, playersOf, type Cast } from './players'
import {
  playerStaves,
  type CustomLayout,
  type Instrument,
  type Player,
  type PlayerId,
  type SongLayouts,
  type StaffName,
} from './types'

export type LayoutRef = 'score' | `part:${string}` | `custom:${string}`

export const partRef = (player: PlayerId): LayoutRef => `part:${player}`

export const isLayoutRef = (value: unknown): value is LayoutRef =>
  value === 'score' ||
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

function choirPairs(players: readonly Player[]): PlayerId[][] {
  const at = (voice: string) => players.find((player) => choirVoiceOf(player.name) === voice)
  const [soprano, alto, tenor, bass] = CHOIR_VOICES.map(at)
  return [
    [soprano, alto],
    [tenor, bass],
  ].flatMap(([upper, lower]) => (upper && lower ? [[upper.id, lower.id]] : []))
}

export function condenseGroupsOf(music: LaidOut, format: LayoutFormat | undefined): CondenseGroups {
  if (format?.condenseGroups) return format.condenseGroups
  const players = playersOf(music)
  return groupsOf(music)
    .filter((group) => group.choir)
    .flatMap((group) => choirPairs(players.filter((player) => group.players.includes(player.id))))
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
): { kind: LayoutKind; players: readonly Player[]; format?: LayoutFormat; name?: StaffName } {
  const players = playersOf(music)
  if (ref.startsWith('part:')) {
    const id = ref.slice('part:'.length)
    const player = players.find((each) => each.id === id)
    if (player) return { kind: 'part', players: [player], format: music.layouts?.parts?.[id] }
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

export function layoutOf(music: LaidOut, ref: LayoutRef = 'score'): ResolvedLayout {
  const scoped = scopeOf(music, ref)
  const scope = { ...scoped, players: playingIn(music, scoped.players) }
  const all = castStaves(music)
  const staves = all.filter((staff) =>
    scope.players.some((each) => playerStaves(each).includes(staff)),
  )
  return {
    ref: scope.kind === 'score' ? 'score' : ref,
    kind: scope.kind,
    ...(scope.name === undefined ? {} : { name: scope.name }),
    players: scope.players,
    staves,
    staffNames: (music.staves ?? []).map((staff) => staff.name),
    format: scope.format,
    full: fullLayout(scope.format, scope.kind),
    condensed: condensedStaves(music, scope.players, scope.format, scope.kind),
    chords: scope.kind !== 'part' || scope.players.some((player) => player.chords),
    ...(scope.format?.voices ? { voices: scope.format.voices } : {}),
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

export const formatOf = (
  layouts: SongLayouts | undefined,
  ref: LayoutRef,
): LayoutFormat | undefined =>
  ref === 'score'
    ? layouts?.score
    : ref.startsWith('part:')
      ? layouts?.parts?.[ref.slice('part:'.length)]
      : layouts?.custom?.find((custom) => `custom:${custom.id}` === ref)?.format

export function withLayoutFormat(
  layouts: SongLayouts | undefined,
  ref: LayoutRef,
  format: LayoutFormat | undefined,
): SongLayouts {
  const all = layouts ?? {}
  if (ref === 'score') {
    const { score: _was, ...rest } = all
    return withoutEmpty(format ? { ...rest, score: format } : rest)
  }
  if (ref.startsWith('part:')) {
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

const singleOnly = (staves: readonly StaffId[]): SingleStaff[] => staves.filter(isSingleStaff)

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
      return { staves: singleOnly(instrument.staves), name, warning: words.to(name) }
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

export const notationLayoutOf = (layout: ResolvedLayout, words?: LayoutWords): NotationLayout => ({
  staves: layout.staves,
  pitch: layout.full.pitch,
  multiRests: layout.full.multiRests,
  chords: layout.chords,
  ...(layout.full.answers === 'hidden' ? { answersHidden: true } : {}),
  condensed: layout.condensed.map(singleOnly),
  ...(words
    ? {
        switching: switchingOf(layout, words),
        divided: dividedOf(layout),
        divisiWords: { divisi: words.divisi, unison: words.unison },
      }
    : {}),
  ...(layout.voices ? { voices: layout.voices } : {}),
  ...(layout.stems ? { stems: layout.stems } : {}),
  ...(layout.voiceRests ? { voiceRests: layout.voiceRests } : {}),
  ...(layout.syncopations ? { syncopations: layout.syncopations } : {}),
  ...(layout.format?.moves ? { moves: layout.format.moves } : {}),
})

export const houseStyleOf = (music: {
  readonly layouts?: SongLayouts
  readonly notation?: NotationRules
}): { readonly format: LayoutFormat; readonly notation: NotationRules } => {
  const { moves: _moves, ...format } = music.layouts?.score ?? {}
  return { format, notation: music.notation ?? {} }
}
