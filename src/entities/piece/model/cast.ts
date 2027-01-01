import { isSingleStaff, staffPlace, type StaffId } from '@piano/music/notation'
import { castStaves, groupsOf, playersOf, type Cast } from './players'
import {
  playerStaves,
  type Instrument,
  type Player,
  type PlayerGroup,
  type PlayerId,
  type PlayerKind,
  type StaffName,
} from './types'

export interface CastEdit {
  readonly players: readonly Player[]
  readonly groups: readonly PlayerGroup[]
}

interface PlayerChange {
  readonly name?: StaffName
  readonly kind?: PlayerKind
  readonly instrument?: Instrument
  readonly chords?: boolean
}

interface GroupChange {
  readonly name?: StaffName
  readonly choir?: boolean
}

const castOf = (music: Cast): CastEdit => ({ players: playersOf(music), groups: groupsOf(music) })

function changed(player: Player, change: PlayerChange): Player {
  const { name: _name, chords: _chords, ...rest } = player
  const name = 'name' in change ? change.name : player.name
  const chords = 'chords' in change ? change.chords : player.chords
  return {
    ...rest,
    ...(name === undefined ? {} : { name }),
    ...(change.kind ? { kind: change.kind } : {}),
    ...(change.instrument
      ? {
          instruments: player.instruments.map((each, at) =>
            at === 0 && change.instrument ? { ...each, instrument: change.instrument } : each,
          ),
        }
      : {}),
    ...(chords ? { chords: true } : {}),
  }
}

export function changedPlayer(music: Cast, id: PlayerId, change: PlayerChange): CastEdit {
  const { players, groups } = castOf(music)
  return {
    players: players.map((player) => (player.id === id ? changed(player, change) : player)),
    groups,
  }
}

const outOfGroups = (groups: readonly PlayerGroup[], id: PlayerId): PlayerGroup[] =>
  groups.flatMap((group) => {
    const players = group.players.filter((each) => each !== id)
    return players.length > 0 ? [{ ...group, players }] : []
  })

function inOrder(music: Cast, ids: readonly PlayerId[]): PlayerId[] {
  const order = playersOf(music).map((player) => player.id)
  return [...ids].sort((a, b) => order.indexOf(a) - order.indexOf(b))
}

export function playerInGroup(music: Cast, id: PlayerId, group: string | null): CastEdit {
  const { players, groups } = castOf(music)
  const left = outOfGroups(groups, id)
  return {
    players,
    groups:
      group === null
        ? left
        : left.map((each) =>
            each.id === group ? { ...each, players: inOrder(music, [...each.players, id]) } : each,
          ),
  }
}

const freeGroupId = (groups: readonly PlayerGroup[]): string => {
  const taken = new Set(groups.map((group) => group.id))
  let n = groups.length + 1
  while (taken.has(`group${n}`)) n += 1
  return `group${n}`
}

export function playerInNewGroup(music: Cast, id: PlayerId): CastEdit {
  const { players, groups } = castOf(music)
  return {
    players,
    groups: [...outOfGroups(groups, id), { id: freeGroupId(groups), players: [id] }],
  }
}

export function changedGroup(music: Cast, id: string, change: GroupChange): CastEdit {
  const { players, groups } = castOf(music)
  return {
    players,
    groups: groups.map((group) => {
      if (group.id !== id) return group
      const { name: _name, choir: _choir, ...rest } = group
      const name = 'name' in change ? change.name : group.name
      const choir = 'choir' in change ? change.choir : group.choir
      return { ...rest, ...(name === undefined ? {} : { name }), ...(choir ? { choir: true } : {}) }
    }),
  }
}

export function withoutGroup(music: Cast, id: string): CastEdit {
  const { players, groups } = castOf(music)
  return { players, groups: groups.filter((group) => group.id !== id) }
}

const hasSingleStavesOnly = (player: Player): boolean => playerStaves(player).every(isSingleStaff)

export const staffPlacesOf = (player: Player): number[] =>
  playerStaves(player).filter(isSingleStaff).map(staffPlace)

const plainOnly = (player: Player): boolean =>
  player.instruments.length === 1 && player.instruments.every((each) => !each.divisi)

export const isSplittable = (player: Player): boolean =>
  playerStaves(player).length > 1 && hasSingleStavesOnly(player) && plainOnly(player)

export function splitPlayer(music: Cast, id: PlayerId): CastEdit {
  const { players, groups } = castOf(music)
  const player = players.find((each) => each.id === id)
  const [held] = player?.instruments ?? []
  if (!player || !held || !isSplittable(player)) return { players, groups }
  const taken = new Set(players.map((each) => each.id))
  const parts = held.staves.map((staff, at): Player => {
    const { instruments: _instruments, chords: _chords, name: _name, ...rest } = player
    const instruments = [{ ...held, staves: [staff] }]
    if (at === 0) return { ...player, instruments }
    const name = isSingleStaff(staff) ? music.staves?.[staffPlace(staff)]?.name : undefined
    let partId = `${id}-${staff}`
    while (taken.has(partId)) partId = `${partId}x`
    taken.add(partId)
    return { ...rest, id: partId, ...(name === undefined ? {} : { name }), instruments }
  })
  return {
    players: players.flatMap((each) => (each.id === id ? parts : [each])),
    groups: groups.map((group) =>
      group.players.includes(id)
        ? {
            ...group,
            players: group.players.flatMap((each) =>
              each === id ? parts.map((part) => part.id) : [each],
            ),
          }
        : group,
    ),
  }
}

export function nextJoinable(music: Cast, id: PlayerId): Player | undefined {
  const players = playersOf(music)
  const at = players.findIndex((player) => player.id === id)
  const player = players[at]
  const next = players[at + 1]
  if (!player || !next || !hasSingleStavesOnly(player) || !hasSingleStavesOnly(next))
    return undefined
  if (!plainOnly(player) || !plainOnly(next)) return undefined
  const last = Math.max(...staffPlacesOf(player))
  const first = Math.min(...staffPlacesOf(next))
  return first === last + 1 ? next : undefined
}

export function joinedPlayer(music: Cast, id: PlayerId): CastEdit {
  const { players, groups } = castOf(music)
  const next = nextJoinable(music, id)
  if (!next) return { players, groups }
  return {
    players: players.flatMap((player) => {
      if (player.id === next.id) return []
      const [held] = player.instruments
      if (player.id !== id || !held) return [player]
      return [
        {
          ...player,
          instruments: [{ ...held, staves: [...held.staves, ...playerStaves(next)] }],
          ...(next.chords ? { chords: true } : {}),
        },
      ]
    }),
    groups: outOfGroups(groups, next.id),
  }
}

export function staffOrderFor(music: Cast, order: readonly PlayerId[]): StaffId[] {
  const players = playersOf(music)
  const all = castStaves(music)
  const byId = new Map(players.map((player) => [player.id, player]))
  return order.flatMap((id) => {
    const player = byId.get(id)
    const own = player ? playerStaves(player) : []
    return all.filter((staff) => own.includes(staff))
  })
}
