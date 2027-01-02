import { useCallback, useEffect, useMemo, useRef } from 'react'
import {
  SILENCE_COUNTED_S,
  useProgressStoreApi,
  withBestTake,
  withFirst,
  withKeyPractised,
  withPracticeTime,
  type FirstId,
  type ProgressStore,
} from '@/entities/progress'
import { usePageLeaving, localDay } from '@/shared/lib'

function recordPracticeTime(store: ProgressStore, seconds: number, now: Date): void {
  const state = store.getState()
  const next = withPracticeTime(state, seconds, localDay(now))
  if (next !== state) store.setState({ seconds: next.seconds, days: next.days })
}

export function recordKeyPractised(store: ProgressStore, key: string, now: Date): void {
  const state = store.getState()
  const next = withKeyPractised(state, key, localDay(now))
  if (next !== state) store.setState({ keys: next.keys })
}

export function recordTakeAccuracy(store: ProgressStore, percent: number | null): void {
  if (percent === null) return
  const state = store.getState()
  const next = withBestTake(state, percent)
  if (next !== state) store.setState({ bestTake: next.bestTake })
}

export function recordFirst(store: ProgressStore, first: FirstId, now: Date): void {
  const state = store.getState()
  const next = withFirst(state, first, localDay(now))
  if (next !== state) store.setState({ firsts: next.firsts })
}

const WRITE_EVERY_MS = 15_000
const SLEPT_AFTER_MS = 120_000

export function usePracticeClock(playing: boolean): { touch: () => void } {
  const store = useProgressStoreApi()
  const since = useRef<number | null>(null)
  const until = useRef(0)
  const uncounted = useRef(0)
  const playingNow = useRef(playing)
  const flush = useCallback(() => {
    const now = Date.now()
    const start = since.current
    if (start === null) return
    const end = playingNow.current ? now : Math.min(now, until.current)
    const passed = end - start > SLEPT_AFTER_MS ? WRITE_EVERY_MS : end - start
    uncounted.current += Math.max(0, passed)
    const seconds = Math.floor(uncounted.current / 1000)
    uncounted.current -= seconds * 1000
    recordPracticeTime(store, seconds, new Date(now))
    since.current = playingNow.current || now < until.current ? now : null
  }, [store])
  useEffect(() => {
    if (playing) {
      playingNow.current = true
      if (since.current === null) since.current = Date.now()
      return
    }
    if (playingNow.current) flush()
    playingNow.current = false
    if (since.current !== null && until.current <= Date.now()) since.current = null
  }, [playing, flush])
  useEffect(() => {
    const timer = setInterval(flush, WRITE_EVERY_MS)
    return () => {
      clearInterval(timer)
      flush()
    }
  }, [flush])
  usePageLeaving(flush)
  const touch = useCallback(() => {
    const now = Date.now()
    if (since.current === null) since.current = now
    else if (!playingNow.current && now > until.current) {
      flush()
      since.current = now
    }
    until.current = now + SILENCE_COUNTED_S * 1000
  }, [flush])
  return useMemo(() => ({ touch }), [touch])
}
