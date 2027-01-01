import type { DraftStaff } from '@/entities/piece'
import { trackOf, withTrack, type PlayerStaves } from '@/features/playback'
import { isSingleStaff, singleStaff } from '@piano/music/notation'

export function followedStaves(
  staves: PlayerStaves,
  from: readonly DraftStaff[],
  to: readonly DraftStaff[],
): PlayerStaves {
  const others: PlayerStaves = Object.fromEntries(
    Object.entries(staves).filter(([id]) => !isSingleStaff(id)),
  )
  const free = new Set(from.keys())
  const take = (at: number): number | undefined => (free.delete(at) ? at : undefined)
  const same = to.map((staff) => take(from.indexOf(staff)))
  return to.reduce<PlayerStaves>((next, { notes }, place) => {
    const was =
      same[place] ??
      take(from[place]?.notes === notes ? place : -1) ??
      take([...free].find((at) => from[at]?.notes === notes) ?? -1) ??
      (from.length === to.length ? take(place) : undefined)
    return was === undefined
      ? next
      : withTrack(next, singleStaff(place), trackOf(staves, singleStaff(was)))
  }, others)
}
