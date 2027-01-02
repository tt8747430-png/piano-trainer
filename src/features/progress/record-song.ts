import { useCallback, useEffect, useRef } from 'react'
import type { PieceId } from '@/entities/piece'
import { useProgressStoreApi, withSongStretch } from '@/entities/progress'
import { usePageLeaving } from '@/shared/lib'
import { usePassingTime } from './record-time'

interface Stretch {
  readonly started: boolean
  readonly played: Set<number>
  ms: number
  bar: number
}

const stretchFrom = (bar: number, started: boolean): Stretch => ({
  started,
  played: new Set(),
  ms: 0,
  bar,
})

export function useSongPlayRecord(
  pieceId: PieceId,
  playing: boolean,
  bar: number,
  lastBar: number,
  pickup: boolean,
): void {
  const store = useProgressStoreApi()
  const stretch = useRef<Stretch | null>(null)
  const count = useCallback((passedMs: number) => {
    if (stretch.current) stretch.current.ms += passedMs
  }, [])
  usePassingTime(playing, count)
  const write = useCallback(
    (at: number) => {
      const now = stretch.current
      if (!now) return
      stretch.current = null
      const end = at >= lastBar
      if (end) now.played.add(at)
      const state = store.getState()
      const songs = withSongStretch(state.songs, pieceId, {
        played: [...now.played],
        at: end ? 0 : at,
        started: now.started,
        seconds: now.ms / 1000,
        bars: lastBar + 1,
        pickup,
        ended: new Date().toISOString(),
      })
      if (songs !== state.songs) store.setState({ songs })
    },
    [store, pieceId, lastBar, pickup],
  )
  useEffect(() => {
    const now = stretch.current
    if (!playing) {
      if (now) write(bar)
      return
    }
    if (!now) stretch.current = stretchFrom(bar, true)
    else if (bar !== now.bar) {
      now.played.add(now.bar)
      now.bar = bar
    }
  }, [playing, bar, write])
  useEffect(
    () => () => {
      const now = stretch.current
      if (now) write(now.bar)
    },
    [write],
  )
  usePageLeaving(() => {
    const now = stretch.current
    if (!now) return
    write(now.bar)
    stretch.current = stretchFrom(now.bar, false)
  })
}
