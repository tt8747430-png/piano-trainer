import { sameValue } from '@/shared/lib'
import {
  defaultLyricsStaff,
  inItsStaff,
  instrumentNamed,
  movementsRestaffed,
  playersOf,
  restaffed,
  type CastEdit,
  staffName,
  unnamedStaff,
  withPianoAt,
  type StaffName,
  type Draft,
  type DraftStaff,
} from '@/entities/piece'
import type { Clef } from '@piano/music'
import { isSingleStaff, singleStaff, staffPlace, type StaffId } from '@piano/music/notation'
import { verseCount } from './lyrics'

export const MOST_STAVES = 8

function withStaff(draft: Draft, place: number, change: (staff: DraftStaff) => DraftStaff): Draft {
  const staff = draft.staves[place]
  const changed = staff && change(staff)
  if (!changed || changed === staff) return draft
  return { ...draft, staves: draft.staves.map((each, i) => (i === place ? changed : each)) }
}

function namedAsShown(draft: Draft, place: number): DraftStaff[] {
  const staff = draft.staves[place]
  if (staff?.extra) return [staff]
  return staff ? [{ ...staff, name: staff.name ?? unnamedStaff(place) }] : []
}

function restaffedThroughout(
  draft: Draft,
  placeOf: (place: number) => number | null,
  restaff: (movement: Draft) => Draft,
): Draft {
  return movementsRestaffed(draft, restaff(draft), inItsStaff(placeOf), restaff)
}

export function changedThroughout(draft: Draft, change: (movement: Draft) => Draft): Draft {
  return change(draft) === draft ? draft : restaffedThroughout(draft, (place) => place, change)
}

export function addStaff(
  draft: Draft,
  place: number,
  instrument: {
    readonly name?: StaffName
    readonly clef?: Clef
    readonly transposition?: number
    readonly belowPiano?: boolean
  } = {},
): Draft {
  const at = Math.max(0, Math.min(place, draft.staves.length))
  const name =
    instrument.name ?? (at < draft.staves.length ? unnamedStaff(draft.staves.length) : undefined)
  const added: DraftStaff = {
    ...(name === undefined ? {} : { name }),
    clef: instrument.clef ?? 'treble',
    ...(instrument.transposition ? { transposition: instrument.transposition } : {}),
    notes: [],
  }
  const { lyricsOn, pianoAt = draft.staves.length } = draft
  const above = at < pianoAt || (at === pianoAt && !instrument.belowPiano)
  const placeOf = (each: number) => (each >= at ? each + 1 : each)
  const sungOn = typeof lyricsOn === 'number' ? placeOf(lyricsOn) : lyricsOn
  return restaffedThroughout(draft, placeOf, (movement) => {
    const staves = [
      ...movement.staves.slice(0, at),
      added,
      ...movement.staves.flatMap((_, each) => (each < at ? [] : namedAsShown(movement, each))),
    ]
    return withPianoAt(
      {
        ...restaffed(movement, placeOf),
        staves,
        lyricsOn: verseCount(draft) === 0 ? defaultLyricsStaff({ staves }) : sungOn,
      },
      above ? pianoAt + 1 : pianoAt,
    )
  })
}

export function removeStaff(draft: Draft, place: number): Draft {
  if (
    !draft.staves[place] ||
    (draft.leadSheet &&
      draft.staves.filter(({ extra }) => !extra).length === 1 &&
      !draft.staves[place].extra)
  )
    return draft
  const { lyricsOn, pianoAt } = draft
  const placeOf = (each: number) => (each === place ? null : each > place ? each - 1 : each)
  return restaffedThroughout(draft, placeOf, (movement) => {
    const staves = movement.staves.filter((_, i) => i !== place)
    const sungOn = typeof lyricsOn === 'number' ? placeOf(lyricsOn) : lyricsOn
    return withPianoAt(
      {
        ...restaffed(movement, placeOf),
        staves,
        lyricsOn: sungOn ?? defaultLyricsStaff({ staves }),
      },
      pianoAt !== undefined && place < pianoAt ? pianoAt - 1 : pianoAt,
    )
  })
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

export function orderStaves(draft: Draft, staves: readonly StaffId[]): Draft {
  const order = staves.filter(isSingleStaff).map(staffPlace)
  const count = draft.staves.length
  const piano = staves.indexOf('treble')
  const moved = piano < 0 ? draft : withPianoAt(draft, piano)
  const each = new Set(order)
  if (order.length !== count || each.size !== count || order.some((at) => !draft.staves[at]))
    return draft
  if (order.every((at, i) => at === i)) return moved.pianoAt === draft.pianoAt ? draft : moved
  const { lyricsOn } = draft
  const placeOf = (each: number) => order.indexOf(each)
  return restaffedThroughout(moved, placeOf, (movement) => ({
    ...restaffed(movement, placeOf),
    staves: order.flatMap((at) => namedAsShown(movement, at)),
    lyricsOn: typeof lyricsOn === 'number' ? placeOf(lyricsOn) : lyricsOn,
  }))
}

export interface StaffInstrument {
  readonly name?: StaffName
  readonly clef: Clef
  readonly transposition?: number
}

function setStaffInstrument(draft: Draft, place: number, instrument: StaffInstrument): Draft {
  return withStaff(draft, place, (staff) => {
    const { name: _name, transposition: _shift, ...kept } = staff
    const changed: DraftStaff = {
      ...kept,
      ...(instrument.name === undefined ? {} : { name: instrument.name }),
      clef: instrument.clef,
      ...(instrument.transposition ? { transposition: instrument.transposition } : {}),
    }
    return sameValue(changed, staff) ? staff : changed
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
  instrument: StaffInstrument,
): Draft => {
  const next = changedThroughout(draft, (movement) =>
    setStaffInstrument(movement, place, instrument),
  )
  return next === draft ? draft : withOwnerOf(next, place, next.staves[place]?.name, true)
}

export function renameStaffOf(draft: Draft, place: number, text: string): Draft {
  const next = changedThroughout(draft, (movement) => renameStaff(movement, place, text))
  return next === draft ? draft : withOwnerOf(next, place, next.staves[place]?.name, false)
}

export function renamePlayer(draft: Draft, id: string, text: string): Draft {
  const players = playersOf(draft)
  const player = players.find((each) => each.id === id)
  if (!player) return draft
  const name = staffName(text)
  const [only, more] = player.instruments
  const staves = (only && more === undefined ? only.staves : []).filter(isSingleStaff)
  const renamed = changedThroughout(draft, (movement) =>
    staves.reduce((kept, staff) => renameStaff(kept, staffPlace(staff), text), movement),
  )
  const { name: _was, ...nameless } = player
  const changed = name === undefined ? nameless : { ...nameless, name }
  if (sameValue(changed, player) && renamed === draft) return draft
  return { ...renamed, players: players.map((each) => (each.id === id ? changed : each)) }
}

export function withCast(draft: Draft, cast: CastEdit): Draft {
  if (
    sameValue(cast.players, playersOf(draft)) &&
    sameValue(cast.groups, draft.groups ?? null) &&
    draft.players !== undefined
  )
    return draft
  return { ...draft, players: cast.players, groups: cast.groups }
}
