import { useEffect, useEffectEvent, useState } from 'react'
import { flowCasts, flowOf, isDegreePiece, type FlowId, type Piece } from '@/entities/piece'
import type { PracticeMode } from '@/features/playback'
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
    nextSong,
  }: {
    tempo: number | undefined
    practice: {
      readonly state: { readonly playing: boolean; readonly mode: PracticeMode }
      readonly play: () => void
    }
    playsOn: PlaysOn
    timesThrough: number
    recording: boolean
    nextSong: (() => void) | undefined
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
    practice.play()
  })
  useEffect(() => {
    if (!playsOn.on) return
    const pause = setTimeout(goOn, PAUSE_MS)
    return () => clearTimeout(pause)
  }, [playsOn.on])
  const takenOver = useEffectEvent(() => {
    if (playsOn.on) playsOn.set(false)
  })
  const { playing, mode } = practice.state
  const byHand = playing || recording || mode !== 'listen'
  useEffect(() => {
    if (byHand) takenOver()
  }, [byHand])
  const playedThrough = useEffectEvent(() => {
    if (recording) return
    const casts = several ? flowCasts(several) : []
    const next = casts[casts.findIndex(({ id }) => id === shown) + 1]
    if (several && next) {
      playsOn.set(true)
      setSearch(movementSearch(several, tempo, next.id))
    } else if (nextSong) {
      playsOn.set(true)
      nextSong()
    }
  })
  useEffect(() => {
    if (timesThrough > 0) playedThrough()
  }, [timesThrough])
  return { several, shown, open }
}
