import { isSingleStaff, staffPlace } from '@/shared/lib/notation'
import {
  flowMusicOf,
  flowOf,
  flowTitle,
  MOST_FLOWS,
  musicOfFlows,
  songFlows,
  songMusicOf,
} from './flows'
import type { PieceMusic } from './music'
import { castStaves, playersOf } from './players'
import { playerStaves, type Flow, type FlowMusic, type PieceStaff, type Player } from './types'

const shapeOf = (player: Player): string =>
  player.instruments
    .map(({ instrument, staves }) => `${instrument}:${staves.map(isSingleStaff).join()}`)
    .join('|')

const nameOf = (player: Player): string => JSON.stringify(player.name ?? '').toLowerCase()

type Matches = ReadonlyMap<Player, Player>

function matched(cast: readonly Player[], own: readonly Player[]): Matches | null {
  const matches = new Map<Player, Player>()
  const free = (player: Player) => !matches.has(player)
  for (const like of [
    (a: Player, b: Player) => shapeOf(a) === shapeOf(b) && nameOf(a) === nameOf(b),
    (a: Player, b: Player) => shapeOf(a) === shapeOf(b),
  ])
    for (const player of own) {
      if ([...matches.values()].includes(player)) continue
      const seat = cast.find((each) => free(each) && like(each, player))
      if (seat) matches.set(seat, player)
    }
  return matches.size === own.length ? matches : null
}

const silent = ({ notes: _notes, spans: _spans, ...staff }: PieceStaff): PieceStaff => ({
  ...staff,
  notes: '',
})

function seatedMusic(music: PieceMusic, whole: PieceMusic, matches: Matches): FlowMusic {
  const flow = flowMusicOf(music)
  if (!whole.staves) return flow
  const from = new Map(
    [...matches].flatMap(([seat, player]) => {
      const own = playerStaves(player)
      return playerStaves(seat).map((staff, at) => [staff, own[at]] as const)
    }),
  )
  const staves = whole.staves.map((staff, place) => {
    const own = [...from].find(([to]) => isSingleStaff(to) && staffPlace(to) === place)?.[1]
    const played = own && isSingleStaff(own) ? music.staves?.[staffPlace(own)] : undefined
    return played ?? silent(staff)
  })
  return { ...flow, staves }
}

export function joinMovements(
  movements: readonly { readonly title?: string; readonly music: PieceMusic }[],
): PieceMusic | null {
  const [whole] = movements.toSorted(
    (a, b) => castStaves(b.music).length - castStaves(a.music).length,
  )
  if (!whole) return null
  const cast = playersOf(whole.music)
  const flows: Flow[] = []
  for (const { title, music } of movements) {
    const matches = matched(cast, playersOf(music))
    if (!matches) return null
    const playing = cast.filter((player) => matches.has(player)).map((player) => player.id)
    const named = flowTitle(flowOf(music).title ?? title ?? '')
    flows.push({
      id: `f${flows.length + 1}`,
      ...(named ? { title: named } : {}),
      ...(playing.length < cast.length ? { players: playing } : {}),
      music: seatedMusic(music, whole.music, matches),
    })
  }
  return flows.length > MOST_FLOWS || movements.some(({ music }) => songFlows(music).length > 1)
    ? null
    : musicOfFlows(songMusicOf(whole.music), flows)
}
