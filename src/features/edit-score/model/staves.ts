import {
  defaultLyricsStaff,
  instrumentNamed,
  playersOf,
  restaffedPlayers,
  type CastEdit,
  staffName,
  type StaffName,
  type Draft,
  type DraftStaff,
} from '@/entities/piece'
import type { Clef } from '@/shared/lib/music'
import { isSingleStaff, singleStaff, staffPlace } from '@/shared/lib/notation'
import { verseCount } from './lyrics'

function restaffed(draft: Draft, placeOf: (place: number) => number | null): Draft {
  if (draft.players === undefined) return draft
  const { players: _was, ...rest } = draft
  const players = restaffedPlayers(draft.players, placeOf)
  return players ? { ...rest, players } : rest
}

function withStaff(draft: Draft, place: number, change: (staff: DraftStaff) => DraftStaff): Draft {
  const staff = draft.staves[place]
  const changed = staff && change(staff)
  if (!changed || changed === staff) return draft
  return { ...draft, staves: draft.staves.map((each, i) => (i === place ? changed : each)) }
}

export function addStaff(
  draft: Draft,
  place: number,
  instrument: {
    readonly name?: StaffName
    readonly clef?: Clef
    readonly transposition?: number
  } = {},
): Draft {
  const at = Math.max(0, Math.min(place, draft.staves.length))
  const added: DraftStaff = {
    ...(instrument.name === undefined ? {} : { name: instrument.name }),
    clef: instrument.clef ?? 'treble',
    ...(instrument.transposition ? { transposition: instrument.transposition } : {}),
    notes: [],
  }
  const { lyricsOn } = draft
  return {
    ...restaffed(draft, (each) => (each >= at ? each + 1 : each)),
    staves: [...draft.staves.slice(0, at), added, ...draft.staves.slice(at)],
    lyricsOn:
      verseCount(draft) === 0
        ? 0
        : typeof lyricsOn === 'number' && lyricsOn >= at
          ? lyricsOn + 1
          : lyricsOn,
  }
}

export function removeStaff(draft: Draft, place: number): Draft {
  if (!draft.staves[place] || (draft.leadSheet && draft.staves.length === 1)) return draft
  const staves = draft.staves.filter((_, i) => i !== place)
  const { lyricsOn } = draft
  return {
    ...restaffed(draft, (each) => (each === place ? null : each > place ? each - 1 : each)),
    staves,
    lyricsOn:
      lyricsOn === place
        ? defaultLyricsStaff({ staves })
        : typeof lyricsOn === 'number' && lyricsOn > place
          ? lyricsOn - 1
          : lyricsOn,
  }
}

function renameStaff(draft: Draft, place: number, text: string): Draft {
  const name = staffName(text)
  return withStaff(draft, place, (staff) => {
    if (name === staff.name) return staff
    const { name: _was, ...nameless } = staff
    return name === undefined ? nameless : { ...nameless, name }
  })
}

export const setStaffClef = (draft: Draft, place: number, clef: Clef): Draft =>
  withStaff(draft, place, (staff) => (staff.clef === clef ? staff : { ...staff, clef }))

export function placeAfterMove(at: number, from: number, to: number): number {
  if (at === from) return to
  if (from < at && at <= to) return at - 1
  if (to <= at && at < from) return at + 1
  return at
}

export function moveStaff(draft: Draft, from: number, to: number): Draft {
  const moved = draft.staves[from]
  const at = Math.max(0, Math.min(to, draft.staves.length - 1))
  if (!moved || at === from) return draft
  const others = draft.staves.filter((_, i) => i !== from)
  const { lyricsOn } = draft
  return {
    ...restaffed(draft, (each) => placeAfterMove(each, from, at)),
    staves: [...others.slice(0, at), moved, ...others.slice(at)],
    lyricsOn: typeof lyricsOn === 'number' ? placeAfterMove(lyricsOn, from, at) : lyricsOn,
  }
}

export function orderStaves(draft: Draft, order: readonly number[]): Draft {
  const count = draft.staves.length
  const each = new Set(order)
  if (order.length !== count || each.size !== count || order.some((at) => !draft.staves[at]))
    return draft
  if (order.every((at, i) => at === i)) return draft
  const { lyricsOn } = draft
  return {
    ...restaffed(draft, (each) => order.indexOf(each)),
    staves: order.flatMap((at) => draft.staves[at] ?? []),
    lyricsOn: typeof lyricsOn === 'number' ? order.indexOf(lyricsOn) : lyricsOn,
  }
}

function setStaffInstrument(
  draft: Draft,
  place: number,
  instrument: { readonly name?: StaffName; readonly clef: Clef },
): Draft {
  return withStaff(draft, place, (staff) => {
    const { name: _was, ...nameless } = staff
    const changed: DraftStaff = {
      ...nameless,
      ...(instrument.name === undefined ? {} : { name: instrument.name }),
      clef: instrument.clef,
    }
    return changed.clef === staff.clef && changed.name === staff.name ? staff : changed
  })
}

function withOwnerOf(
  draft: Draft,
  place: number,
  name: StaffName | undefined,
  instrument: boolean,
): Draft {
  if (draft.players === undefined) return draft
  const staff = singleStaff(place)
  return {
    ...draft,
    players: draft.players.map((player) => {
      const owner = player.instruments.findIndex(
        (each) => each.staves.length === 1 && each.staves[0] === staff,
      )
      if (owner < 0) return player
      const instruments = instrument
        ? player.instruments.map((each, at) =>
            at === owner ? { ...each, instrument: instrumentNamed(name) } : each,
          )
        : player.instruments
      if (player.instruments.length > 1) return { ...player, instruments }
      const { name: _was, ...nameless } = player
      return { ...nameless, ...(name === undefined ? {} : { name }), instruments }
    }),
  }
}

export const setInstrumentOf = (
  draft: Draft,
  place: number,
  instrument: { readonly name?: StaffName; readonly clef: Clef },
): Draft => {
  const next = setStaffInstrument(draft, place, instrument)
  return next === draft ? draft : withOwnerOf(next, place, next.staves[place]?.name, true)
}

export function renameStaffOf(draft: Draft, place: number, text: string): Draft {
  const next = renameStaff(draft, place, text)
  return next === draft ? draft : withOwnerOf(next, place, next.staves[place]?.name, false)
}

export function renamePlayer(draft: Draft, id: string, text: string): Draft {
  const players = playersOf(draft)
  const player = players.find((each) => each.id === id)
  if (!player) return draft
  const name = staffName(text)
  const [only, more] = player.instruments
  const renamed = (only && more === undefined ? only.staves : [])
    .filter(isSingleStaff)
    .reduce((kept, staff) => renameStaff(kept, staffPlace(staff), text), draft)
  const { name: _was, ...nameless } = player
  const changed = name === undefined ? nameless : { ...nameless, name }
  if (JSON.stringify(changed) === JSON.stringify(player) && renamed === draft) return draft
  return { ...renamed, players: players.map((each) => (each.id === id ? changed : each)) }
}

export function withCast(draft: Draft, cast: CastEdit): Draft {
  if (
    JSON.stringify(cast.players) === JSON.stringify(playersOf(draft)) &&
    JSON.stringify(cast.groups) === JSON.stringify(draft.groups ?? null) &&
    draft.players !== undefined
  )
    return draft
  return { ...draft, players: cast.players, groups: cast.groups }
}
