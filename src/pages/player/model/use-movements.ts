import { useEffect, useEffectEvent, useState } from 'react'
import { flowCasts, flowOf, isDegreePiece, type FlowId, type Piece } from '@/entities/piece'
import type { PracticePlayer } from '@/widgets/player'
import { movementSearch } from './movement-search'
import type { PlayerSearch } from './player-search'

const PAUSE_MS = 2000

export interface PlaysOn {
  readonly on: boolean
  readonly set: (on: boolean) => void
}

export function useTimesThrough() {
  const [times, setTimes] = useState(0)
  return { times, count: () => setTimes((before) => before + 1) }
}

export function useMovements(
  piece: Piece,
  setSearch: (patch: Partial<PlayerSearch>) => void,
  {
    tempo,
    practice,
    playsOn,
    timesThrough,
    recording,
  }: {
    tempo: number | undefined
    practice: PracticePlayer['practice']
    playsOn: PlaysOn
    timesThrough: number
    recording: boolean
  },
) {
  const several = !isDegreePiece(piece) && flowCasts(piece).length > 1 ? piece : null
  const shown = several && flowOf(several).id
  const open = (id: FlowId) => {
    playsOn.set(false)
    if (several) setSearch(movementSearch(several, tempo, id))
  }
  const goOn = useEffectEvent(() => {
    playsOn.set(false)
    if (!practice.state.playing) practice.play()
  })
  useEffect(() => {
    if (!playsOn.on) return
    const pause = setTimeout(goOn, PAUSE_MS)
    return () => clearTimeout(pause)
  }, [playsOn.on])
  const playedThrough = useEffectEvent(() => {
    if (recording || !several) return
    const casts = flowCasts(several)
    const next = casts[casts.findIndex(({ id }) => id === shown) + 1]
    if (!next) return
    playsOn.set(true)
    setSearch(movementSearch(several, tempo, next.id))
  })
  useEffect(() => {
    if (timesThrough > 0) playedThrough()
  }, [timesThrough])
  return { several, shown, open }
}
