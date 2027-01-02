import {
  barsOf,
  choirVoiceOf,
  instrumentNamed,
  INSTRUMENTS_MAX,
  isUsedElsewhere,
  ownStavesOf,
  playersOf,
  playingThroughout,
  UNDIVIDED,
  type DivisiChange,
  type Draft,
  type Player,
  type PlayerId,
  type PlayerInstrument,
  type StaffName,
} from '@/entities/piece'
import type { Clef } from '@piano/music'
import { isSingleStaff, singleStaff, staffPlace, type SingleStaff } from '@piano/music/notation'
import { knownInstrument } from './instrument-ranges'
import { playersNumbered } from './player-numbers'
import { addStaff, MOST_STAVES, removeStaff, setInstrumentOf, type StaffInstrument } from './staves'

export const DIVISIONS_MOST = 4

export interface NewInstrument {
  readonly name?: StaffName
  readonly clef?: Clef
  readonly lower?: Clef
  readonly transposition?: number
  readonly belowPiano?: boolean
}

const withPlayers = (draft: Draft): Draft => ({ ...draft, players: playersOf(draft) })

const changedPlayer = (draft: Draft, id: PlayerId, change: (player: Player) => Player): Draft => ({
  ...draft,
  players: playersOf(draft).map((player) => (player.id === id ? change(player) : player)),
})

const lastPlace = (player: Player): number | undefined => {
  const places = ownStavesOf(player).filter(isSingleStaff).map(staffPlace)
  return places.length > 0 ? Math.max(...places) : undefined
}

function stavesAdded(draft: Draft, place: number, added: NewInstrument) {
  const own = {
    ...(added.name === undefined ? {} : { name: added.name }),
    ...(added.transposition ? { transposition: added.transposition } : {}),
    ...(added.belowPiano ? { belowPiano: true } : {}),
  }
  const upper = addStaff(withPlayers(draft), place, {
    ...own,
    ...(added.clef === undefined ? {} : { clef: added.clef }),
  })
  const next =
    added.lower === undefined ? upper : addStaff(upper, place + 1, { ...own, clef: added.lower })
  const size = added.lower === undefined ? 1 : 2
  const staves = Array.from({ length: size }, (_, at) => singleStaff(place + at))
  const instrument: PlayerInstrument = { instrument: instrumentNamed(added.name), staves }
  return { next, instrument }
}

export function addPlayer(draft: Draft, at: number, added: NewInstrument): Draft {
  const place = Math.max(0, Math.min(at, draft.staves.length))
  const { next, instrument } = stavesAdded(draft, place, added)
  const players = next.players ?? []
  const { parts = {}, custom = [] } = draft.layouts
  const taken = new Set([
    ...players.map((each) => each.id),
    ...Object.keys(parts),
    ...custom.flatMap((layout) => layout.players),
  ])
  let id = `staff${place}`
  while (taken.has(id)) id = `${id}x`
  const player: Player = {
    id,
    ...(added.name === undefined ? {} : { name: added.name }),
    kind: choirVoiceOf(added.name) ? 'section' : 'solo',
    instruments: [instrument],
  }
  return playersNumbered(
    playingThroughout({ ...next, players: [...players, player] }, id),
    knownInstrument(added.name),
  )
}

export function removeStaves(draft: Draft, place: number, count: number): Draft {
  const instrument = knownInstrument(draft.staves[place]?.name)
  const before = withPlayers(draft)
  const next = Array.from({ length: count }).reduce<Draft>(
    (left) => removeStaff(left, place),
    before,
  )
  return next === before ? draft : playersNumbered(next, instrument)
}

export function changeInstrument(draft: Draft, place: number, instrument: StaffInstrument): Draft {
  const before = withPlayers(draft)
  const next = setInstrumentOf(before, place, instrument)
  if (next === before) return draft
  const was = knownInstrument(draft.staves[place]?.name)
  return playersNumbered(playersNumbered(next, was), knownInstrument(instrument.name))
}

export function addInstrument(draft: Draft, id: PlayerId, added: NewInstrument): Draft {
  const player = playersOf(draft).find((each) => each.id === id)
  const size = added.lower === undefined ? 1 : 2
  if (!player || player.instruments.length >= INSTRUMENTS_MAX) return draft
  if (draft.staves.length + size > MOST_STAVES) return draft
  const after = lastPlace(player)
  const { pianoAt = draft.staves.length } = draft
  const place = after === undefined ? pianoAt : after + 1
  const belowPiano = after !== undefined && after >= pianoAt
  const { next, instrument } = stavesAdded(draft, place, { ...added, belowPiano })
  return changedPlayer(next, id, (each) => ({
    ...each,
    instruments: [...each.instruments, instrument],
  }))
}

export function moveInstrumentUp(draft: Draft, id: PlayerId, at: number): Draft {
  const player = playersOf(draft).find((each) => each.id === id)
  const moved = player?.instruments[at]
  const before = player?.instruments[at - 1]
  if (!moved || !before) return draft
  return changedPlayer(draft, id, (each) => ({
    ...each,
    instruments: each.instruments.map((instrument, place) =>
      place === at - 1 ? moved : place === at ? before : instrument,
    ),
  }))
}

export function removeInstrument(draft: Draft, id: PlayerId, at: number): Draft {
  const player = playersOf(draft).find((each) => each.id === id)
  const instrument = player?.instruments[at]
  if (!player || !instrument || player.instruments.length < 2) return draft
  const places = [...instrument.staves, ...(instrument.divisi?.staves ?? [])]
    .filter(isSingleStaff)
    .map(staffPlace)
    .sort((a, b) => b - a)
  if (places.length === 0) return draft
  return places.reduce((left, place) => removeStaff(left, place), withPlayers(draft))
}

interface Owned {
  readonly player: Player
  readonly at: number
  readonly instrument: PlayerInstrument
}

function ownerOf(draft: Draft, staff: SingleStaff): Owned | undefined {
  for (const player of playersOf(draft)) {
    const at = player.instruments.findIndex(
      (instrument) => instrument.staves.length === 1 && instrument.staves[0] === staff,
    )
    const instrument = player.instruments[at]
    if (instrument && player.kind === 'section') return { player, at, instrument }
  }
  return undefined
}

export const canDivide = (draft: Draft, staff: SingleStaff): boolean =>
  ownerOf(draft, staff) !== undefined

const partsAt = (changes: readonly DivisiChange[], bar: number): number =>
  changes.filter((change) => change.bar <= bar).at(-1)?.parts ?? 1

function settled(changes: readonly DivisiChange[]): DivisiChange[] {
  let parts = 1
  return [...changes]
    .sort((a, b) => a.bar - b.bar)
    .filter((change) => {
      if (change.parts === parts) return false
      parts = change.parts
      return true
    })
}

function withChange(
  changes: readonly DivisiChange[],
  bar: number,
  parts: number,
  { until, bars }: { readonly until?: number; readonly bars: number },
): DivisiChange[] {
  const kept = changes.filter((change) =>
    until === undefined ? change.bar !== bar : change.bar < bar || change.bar > until,
  )
  const back =
    until !== undefined && until + 1 <= bars && !kept.some((each) => each.bar === until + 1)
      ? [{ bar: until + 1, parts: partsAt(changes, until + 1) }]
      : []
  return settled([...kept, { bar, parts }, ...back])
}

function withDivisi(
  draft: Draft,
  owned: Owned,
  changes: readonly DivisiChange[],
  staves: readonly SingleStaff[],
): Draft {
  return changedPlayer(draft, owned.player.id, (player) => ({
    ...player,
    instruments: player.instruments.map((instrument, at) => {
      if (at !== owned.at) return instrument
      const { divisi: was, ...rest } = instrument
      const divided = changes.length > 0 || was?.movements !== undefined
      return divided && staves.length > 0
        ? {
            ...rest,
            divisi: { ...was, staves, changes: changes.length > 0 ? changes : UNDIVIDED },
          }
        : rest
    }),
  }))
}

export function divide(
  draft: Draft,
  staff: SingleStaff,
  { from, to }: { readonly from: number; readonly to: number },
  parts: number,
): Draft {
  const owned = ownerOf(draft, staff)
  if (!owned || parts < 2 || parts > DIVISIONS_MOST) return draft
  const have = owned.instrument.divisi?.staves ?? []
  const missing = parts - 1 - have.length
  if (draft.staves.length + Math.max(0, missing) > MOST_STAVES) return draft
  const home = draft.staves[staffPlace(staff)]
  let next = withPlayers(draft)
  const added: SingleStaff[] = []
  for (let n = 0; n < missing; n += 1) {
    const place = staffPlace(have.at(-1) ?? staff) + 1 + n
    next = addStaff(next, place, {
      name: `${have.length + n + 2}.`,
      ...(home?.clef ? { clef: home.clef } : {}),
      ...(home?.transposition ? { transposition: home.transposition } : {}),
      belowPiano: draft.pianoAt !== undefined && staffPlace(staff) >= draft.pianoAt,
    })
    added.push(singleStaff(place))
  }
  const moved = ownerOf(next, staff)
  if (!moved) return draft
  const staves = [...(moved.instrument.divisi?.staves ?? []), ...added]
  return withDivisi(
    next,
    moved,
    withChange(moved.instrument.divisi?.changes ?? [], from + 1, parts, {
      until: to + 1,
      bars: barsOf(next).length,
    }),
    staves,
  )
}

export function unison(draft: Draft, staff: SingleStaff, from: number): Draft {
  const owned = ownerOf(draft, staff)
  const divisi = owned?.instrument.divisi
  if (!owned || !divisi) return draft
  const changes = withChange(divisi.changes, from + 1, 1, { bars: barsOf(draft).length })
  const next = withDivisi(withPlayers(draft), owned, changes, divisi.staves)
  if (changes.length > 0 || divisi.movements) return next
  return divisi.staves
    .map(staffPlace)
    .filter((place) => draft.staves[place]?.notes.length === 0 && !isUsedElsewhere(draft, place))
    .sort((a, b) => b - a)
    .reduce(removeStaff, next)
}
