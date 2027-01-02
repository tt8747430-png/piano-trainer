import { NOTE_VOICES } from '@piano/music'
import { singleStaff, type StaffId } from '@piano/music/notation'
import { staffPlacesOf } from './cast'
import type { Draft } from './draft'
import type { VoicesShown } from './piece-layout'
import { playersOf } from './players'
import { voicesMoved, type VoicePlaceOf } from './restaff'
import { playerStaves, type CustomLayout, type Player, type PlayerId } from './types'

type PlayersRecast = (players: readonly PlayerId[], listed?: VoicesShown) => readonly PlayerId[]

const playersById = (draft: Draft): ReadonlyMap<PlayerId, Player> =>
  new Map(playersOf(draft).map((player) => [player.id, player]))

export function playersRecast(
  before: Draft,
  after: Draft,
  voicePlaceOf: VoicePlaceOf,
): PlayersRecast {
  const was = playersById(before)
  const holders = new Map<StaffId, PlayerId>(
    playersOf(after).flatMap((player) =>
      playerStaves(player).map((staff) => [staff, player.id] as const),
    ),
  )
  return (players, listed = {}) =>
    players.flatMap((id) => {
      const player = was.get(id)
      const own = player ? staffPlacesOf(player) : []
      if (own.length === 0) return [id]
      return own.flatMap((place) =>
        (listed[singleStaff(place)] ?? NOTE_VOICES).flatMap((voice) => {
          const to = voicePlaceOf({ place, voice })
          return (to && holders.get(singleStaff(to.place))) ?? []
        }),
      )
    })
}

export function recastLayouts(before: Draft, after: Draft, voicePlaceOf: VoicePlaceOf): Draft {
  const { custom } = before.layouts
  if (!custom) return after
  const was = playersById(before)
  const playersNow = playersRecast(before, after, voicePlaceOf)
  const recast = (layout: CustomLayout): CustomLayout => {
    const places = new Set(
      layout.players.flatMap((id) => {
        const player = was.get(id)
        return player ? staffPlacesOf(player) : []
      }),
    )
    const listed = layout.format?.voices ?? {}
    const voices = voicesMoved(listed, before.staves, voicePlaceOf, (place) => places.has(place))
    const { voices: _voices, ...format } =
      after.layouts.custom?.find((each) => each.id === layout.id)?.format ?? {}
    const next = { ...format, ...(Object.keys(voices).length > 0 ? { voices } : {}) }
    const { format: _format, ...rest } = layout
    return {
      ...rest,
      players: [...new Set(playersNow(layout.players, listed))],
      ...(Object.keys(next).length > 0 ? { format: next } : {}),
    }
  }
  return { ...after, layouts: { ...after.layouts, custom: custom.map(recast) } }
}
