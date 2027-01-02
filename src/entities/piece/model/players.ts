import type { ExtraStaff } from '@piano/music'
import { isOneOf } from '@piano/ui/lib'
import { isRecord, recordOf } from '@/shared/lib'
import {
  isSingleStaff,
  isStaffId,
  PIANO_STAVES,
  stavesInOrder,
  singleStaff,
  staffPlace,
  type SingleStaff,
  type StaffId,
} from '@piano/music/notation'
import { FLOW_ID, isPlayerId } from './piece-layout'
import {
  INSTRUMENTS,
  PLAYER_KINDS,
  STAFF_NAME_MAX,
  hasOwnStaves,
  playerStaves,
  staffName,
  type Divisi,
  type DivisiChange,
  type Instrument,
  type PieceStaff,
  type Player,
  type PlayerGroup,
  type PlayerId,
  type PlayerInstrument,
  type StaffName,
} from './types'

const CHOIR_VOICES = ['soprano', 'alto', 'tenor', 'bass'] as const
export type ChoirVoice = (typeof CHOIR_VOICES)[number]

const CHOIR_NAMES: Readonly<Record<ChoirVoice, readonly string[]>> = {
  soprano: ['soprano', 'сопрано', 's', 's.', 'sop.', 'с', 'с.'],
  alto: ['alto', 'альт', 'альты', 'a', 'a.', 'а', 'а.'],
  tenor: ['tenor', 'тенор', 'теноры', 't', 't.', 'т', 'т.', 'ten.'],
  bass: ['bass', 'бас', 'басы', 'b', 'b.', 'б', 'б.', 'baritone', 'баритон'],
}

const SUNG = ['voice', 'голос', 'vocals', 'вокал', 'choir', 'хор', 'melody', 'мелодия']
const KEYBOARD: Readonly<Partial<Record<Instrument, readonly string[]>>> = {
  piano: ['piano', 'фортепиано', 'pno.', 'фп.', 'pf.', 'keyboard'],
  organ: ['organ', 'орган'],
}

const isPlayerKind = isOneOf(PLAYER_KINDS)
const isInstrument = isOneOf(INSTRUMENTS)

const nameWords = (name: StaffName | undefined): readonly string[] =>
  (name === undefined ? [] : typeof name === 'string' ? [name] : [name.en, name.ru])
    .map((each) => each.trim().toLowerCase())
    .filter((each) => each !== '')

const firstWord = (text: string) => text.split(/[\s\d]+/)[0] ?? ''

const voiceSaid = (text: string): ChoirVoice | undefined =>
  CHOIR_VOICES.find(
    (voice) => CHOIR_NAMES[voice].includes(text) || CHOIR_NAMES[voice].includes(firstWord(text)),
  )

export function choirVoiceOf(name: StaffName | undefined): ChoirVoice | undefined {
  const [voice, ...others] = nameWords(name).map(voiceSaid)
  return others.every((other) => other === voice) ? voice : undefined
}

const LETTER_VOICES: Readonly<Record<string, ChoirVoice>> = {
  s: 'soprano',
  a: 'alto',
  t: 'tenor',
  b: 'bass',
  с: 'soprano',
  а: 'alto',
  т: 'tenor',
  б: 'bass',
}

function tokenVoices(token: string): readonly ChoirVoice[] {
  const whole = CHOIR_VOICES.find((voice) => CHOIR_NAMES[voice].includes(token))
  if (whole) return [whole]
  const letters = [...token.replaceAll('.', '')]
  const voices = letters.flatMap((letter) => {
    const voice = LETTER_VOICES[letter]
    return voice ? [voice] : []
  })
  return letters.length === 2 && voices.length === 2 ? voices : []
}

export function choirPairOf(
  name: StaffName | undefined,
): readonly [ChoirVoice, ChoirVoice] | undefined {
  for (const text of nameWords(name)) {
    const voices = text
      .split(/[\s/,&+]+|\band\b|\bи\b/)
      .filter((token) => token !== '')
      .flatMap(tokenVoices)
    const [upper, lower, more] = voices
    if (upper && lower && more === undefined && upper !== lower) return [upper, lower]
  }
  return undefined
}

export function instrumentNamed(name: StaffName | undefined): Instrument {
  const words = nameWords(name)
  for (const instrument of ['piano', 'organ'] as const)
    if (words.some((text) => KEYBOARD[instrument]?.includes(firstWord(text)))) return instrument
  if (choirVoiceOf(name) || words.some((text) => SUNG.includes(firstWord(text)))) return 'voice'
  return 'other'
}

const sameName = (a: StaffName | undefined, b: StaffName | undefined): boolean =>
  JSON.stringify(nameWords(a)) === JSON.stringify(nameWords(b)) && nameWords(a).length > 0

const PIANO_PLAYER: PlayerId = 'piano'
const staffPlayerId = (place: number): PlayerId => `staff${place}`

export interface Cast {
  readonly staves?: readonly Pick<PieceStaff, 'name' | 'extra'>[]
  readonly leadSheet?: boolean
  readonly pianoAt?: number
  readonly players?: readonly Player[]
  readonly groups?: readonly PlayerGroup[]
}

const hasPiano = (cast: Cast) => !(cast.leadSheet === true && hasOwnStaves(cast))

function derivedPlayers(cast: Cast, free: readonly StaffId[]): Player[] {
  const players: Player[] = []
  const staves = cast.staves ?? []
  let open: { player: Player; name: StaffName | undefined } | null = null
  staves.forEach((staff, place) => {
    if (staff.extra) return
    const id = singleStaff(place)
    if (!free.includes(id)) {
      open = null
      return
    }
    const last = open
    const [held] = last?.player.instruments ?? []
    if (last && held && sameName(last.name, staff.name)) {
      const player: Player = {
        ...last.player,
        instruments: [{ ...held, staves: [...held.staves, id] }],
      }
      players[players.length - 1] = player
      open = { player, name: staff.name }
      return
    }
    const player: Player = {
      id: staffPlayerId(place),
      ...(staff.name === undefined ? {} : { name: staff.name }),
      kind: choirVoiceOf(staff.name) ? 'section' : 'solo',
      instruments: [{ instrument: instrumentNamed(staff.name), staves: [id] }],
    }
    players.push(player)
    open = { player, name: staff.name }
  })
  if (hasPiano(cast) && PIANO_STAVES.every((staff) => free.includes(staff)))
    players.push({
      id: PIANO_PLAYER,
      kind: 'solo',
      instruments: [{ instrument: 'piano', staves: PIANO_STAVES }],
    })
  const top = cast.players?.length ? undefined : players[0]
  return players.map((player) =>
    player === top || player.id === PIANO_PLAYER ? { ...player, chords: true } : player,
  )
}

export function castStaves(cast: Cast): readonly StaffId[] {
  const all = stavesInOrder(cast.staves ?? [], cast.pianoAt)
  return hasPiano(cast) ? all : all.filter((staff) => isSingleStaff(staff) && !extraOf(cast, staff))
}

const extraOf = (cast: Cast, staff: StaffId): ExtraStaff | undefined =>
  isSingleStaff(staff) ? cast.staves?.[staffPlace(staff)]?.extra : undefined

function withExtraStaves(player: Player, cast: Cast, all: readonly StaffId[]): Player {
  const instruments = player.instruments.map((instrument) => {
    const own = (staff: StaffId) => {
      const extra = extraOf(cast, staff)
      return instrument.staves.includes(extra ? (extra.hand === 'rh' ? 'treble' : 'bass') : staff)
    }
    const staves = all.filter(own)
    return staves.length === instrument.staves.length ? instrument : { ...instrument, staves }
  })
  return { ...player, instruments }
}

function keptDivisi(
  divisi: Divisi | undefined,
  free: (staff: StaffId) => boolean,
): Divisi | undefined {
  if (!divisi) return undefined
  const staves = divisi.staves.filter(free)
  return staves.length > 0 ? { ...divisi, staves } : undefined
}

function withStaves(
  instrument: PlayerInstrument,
  keep: (staff: StaffId) => boolean,
): PlayerInstrument | null {
  const staves = instrument.staves.filter(keep)
  if (staves.length === 0) return null
  const { divisi: _was, ...rest } = instrument
  const divisi = staves.length === 1 ? keptDivisi(instrument.divisi, keep) : undefined
  return { ...rest, staves, ...(divisi ? { divisi } : {}) }
}

export function playersOf(cast: Cast): readonly Player[] {
  const seated = castStaves(cast)
  const all = seated.filter((staff) => !extraOf(cast, staff))
  const taken = new Set<StaffId>()
  const kept = (cast.players ?? []).flatMap((player) => {
    const instruments = player.instruments.flatMap((instrument) => {
      const own = withStaves(instrument, (staff) => all.includes(staff) && !taken.has(staff))
      if (!own) return []
      for (const staff of [...own.staves, ...(own.divisi?.staves ?? [])]) taken.add(staff)
      return [own]
    })
    return instruments.length > 0 ? [{ ...player, instruments }] : []
  })
  const derived = derivedPlayers(
    cast,
    all.filter((staff) => !taken.has(staff)),
  ).filter((player) => !kept.some((each) => each.id === player.id))
  const order = (player: Player) =>
    Math.min(...playerStaves(player).map((staff) => all.indexOf(staff)))
  return [...kept, ...derived]
    .sort((a, b) => order(a) - order(b))
    .map((player) => withExtraStaves(player, cast, seated))
}

export function freshPlayerIds(players: readonly Player[]): () => PlayerId {
  const taken = new Set(players.map((player) => player.id))
  return () => {
    let at = 0
    while (taken.has(`voice${at}`)) at += 1
    const id = `voice${at}`
    taken.add(id)
    return id
  }
}

export const pianoNameOf = (cast: Cast): StaffName | undefined =>
  playersOf(cast).find((player) => playerStaves(player).includes('treble'))?.name

export function groupsOf(cast: Cast): readonly PlayerGroup[] {
  const players = playersOf(cast)
  const ids = new Set(players.map((player) => player.id))
  if (cast.groups !== undefined)
    return cast.groups.flatMap((group) => {
      const kept = group.players.filter((id) => ids.has(id))
      return kept.length > 0 ? [{ ...group, players: kept }] : []
    })
  const choir = players.filter((player) => choirVoiceOf(player.name) !== undefined)
  return choir.length >= 2
    ? [{ id: 'choir', players: choir.map((player) => player.id), choir: true }]
    : []
}

const PLAYERS_MAX = 64
export const INSTRUMENTS_MAX = 8
const DIVISIONS_MAX = 8
const BARS_MAX = 10_000

function savedName(saved: unknown): StaffName | undefined {
  if (typeof saved === 'string') return staffName(saved)
  if (isRecord(saved) && typeof saved.en === 'string' && typeof saved.ru === 'string')
    return { en: saved.en.slice(0, STAFF_NAME_MAX), ru: saved.ru.slice(0, STAFF_NAME_MAX) }
  return undefined
}

const isBar = (value: unknown): value is number =>
  typeof value === 'number' && Number.isInteger(value) && value >= 1 && value <= BARS_MAX

function savedChanges(saved: unknown, most: number): DivisiChange[] {
  if (!Array.isArray(saved)) return []
  const changes: DivisiChange[] = []
  for (const each of saved) {
    if (!isRecord(each) || !isBar(each.bar)) continue
    const { parts } = each
    if (typeof parts !== 'number' || !Number.isInteger(parts) || parts < 1 || parts > most) continue
    const last = changes.at(-1)
    if (last && each.bar <= last.bar) continue
    changes.push({ bar: each.bar, parts })
  }
  return changes
}

function savedDivisi(saved: unknown, taken: Set<StaffId>): Divisi | undefined {
  if (!isRecord(saved) || !Array.isArray(saved.staves)) return undefined
  const staves = saved.staves
    .filter((staff): staff is SingleStaff => isStaffId(staff) && isSingleStaff(staff))
    .filter((staff) => !taken.has(staff))
    .slice(0, DIVISIONS_MAX - 1)
  for (const staff of staves) taken.add(staff)
  const changes = savedChanges(saved.changes, staves.length + 1)
  if (staves.length === 0 || changes.length === 0) return undefined
  const movements = Object.entries(recordOf(saved.movements)).flatMap(([id, own]) => {
    const read = FLOW_ID.test(id) ? savedChanges(own, staves.length + 1) : []
    return read.length > 0 ? [[id, read] as const] : []
  })
  return {
    staves,
    changes,
    ...(movements.length > 0 ? { movements: Object.fromEntries(movements) } : {}),
  }
}

function savedInstrument(
  saved: unknown,
  taken: Set<StaffId>,
  fallback: Instrument,
): PlayerInstrument | null {
  if (!isRecord(saved) || !Array.isArray(saved.staves)) return null
  const staves = [...new Set(saved.staves.filter(isStaffId))].filter((staff) => !taken.has(staff))
  if (staves.length === 0) return null
  for (const staff of staves) taken.add(staff)
  const name = savedName(saved.name)
  const [only, more] = staves
  const divisi =
    only !== undefined && more === undefined && isSingleStaff(only)
      ? savedDivisi(saved.divisi, taken)
      : undefined
  return {
    instrument: isInstrument(saved.instrument) ? saved.instrument : fallback,
    staves,
    ...(name === undefined ? {} : { name }),
    ...(divisi ? { divisi } : {}),
  }
}

function savedPlayer(saved: unknown): Player | null {
  if (!isRecord(saved) || !isPlayerId(saved.id) || !Array.isArray(saved.instruments)) return null
  const name = savedName(saved.name)
  const taken = new Set<StaffId>()
  const instruments = saved.instruments
    .slice(0, INSTRUMENTS_MAX)
    .flatMap((each) => savedInstrument(each, taken, instrumentNamed(name)) ?? [])
  if (instruments.length === 0) return null
  const short = typeof saved.short === 'string' ? staffName(saved.short) : undefined
  return {
    id: saved.id,
    ...(name === undefined ? {} : { name }),
    ...(short === undefined ? {} : { short }),
    kind: isPlayerKind(saved.kind) ? saved.kind : 'solo',
    instruments,
    ...(saved.chords === true ? { chords: true } : {}),
  }
}

export function savedPlayers(saved: unknown): readonly Player[] | undefined {
  if (!Array.isArray(saved)) return undefined
  const ids = new Set<string>()
  const players = saved.slice(0, PLAYERS_MAX).flatMap((each) => {
    const player = savedPlayer(each)
    if (!player || ids.has(player.id)) return []
    ids.add(player.id)
    return [player]
  })
  return players.length > 0 ? players : undefined
}

export function savedPlayerGroups(saved: unknown): readonly PlayerGroup[] | undefined {
  if (!Array.isArray(saved)) return undefined
  const ids = new Set<string>()
  return saved.slice(0, PLAYERS_MAX).flatMap((each): PlayerGroup[] => {
    if (!isRecord(each) || !isPlayerId(each.id) || ids.has(each.id)) return []
    if (!Array.isArray(each.players)) return []
    ids.add(each.id)
    const name = savedName(each.name)
    return [
      {
        id: each.id,
        ...(name === undefined ? {} : { name }),
        players: [...new Set(each.players.filter(isPlayerId))],
        ...(each.choir === true ? { choir: true } : {}),
      },
    ]
  })
}

export function restaffedPlayers(
  players: readonly Player[] | undefined,
  placeOf: (place: number) => number | null,
): readonly Player[] | undefined {
  if (players === undefined) return undefined
  const movedStaff = (staff: StaffId): StaffId[] => {
    if (!isSingleStaff(staff)) return [staff]
    const place = placeOf(staffPlace(staff))
    return place === null ? [] : [singleStaff(place)]
  }
  const movedDivision = (staff: SingleStaff): SingleStaff[] => {
    const place = placeOf(staffPlace(staff))
    return place === null ? [] : [singleStaff(place)]
  }
  const moved = players.flatMap((player) => {
    const instruments = player.instruments.flatMap((instrument): PlayerInstrument[] => {
      const staves = instrument.staves.flatMap(movedStaff)
      if (staves.length === 0) return []
      const { divisi, ...rest } = instrument
      const divisions = divisi?.staves.flatMap(movedDivision) ?? []
      return [
        {
          ...rest,
          staves,
          ...(divisi && divisions.length > 0 ? { divisi: { ...divisi, staves: divisions } } : {}),
        },
      ]
    })
    return instruments.length > 0 ? [{ ...player, instruments }] : []
  })
  return moved.length > 0 ? moved : undefined
}
