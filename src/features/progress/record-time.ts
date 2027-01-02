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

const underASecond = new WeakMap<ProgressStore, number>()

function recordPracticeTime(store: ProgressStore, passedMs: number, now: Date): void {
  const uncounted = (underASecond.get(store) ?? 0) + passedMs
  const seconds = Math.floor(uncounted / 1000)
  underASecond.set(store, uncounted - seconds * 1000)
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

interface PracticeClock {
  readonly touch: () => void
}

export function usePracticeClock(playing: boolean): PracticeClock {
  const store = useProgressStoreApi()
  const count = useCallback(
    (passedMs: number, now: Date) => recordPracticeTime(store, passedMs, now),
    [store],
  )
  return usePassingTime(playing, count)
}

export function usePassingTime(
  playing: boolean,
  onPassed: (passedMs: number, now: Date) => void,
): PracticeClock {
  const since = useRef<number | null>(null)
  const until = useRef(0)
  const playingNow = useRef(playing)
  const flush = useCallback(() => {
    const now = Date.now()
    const start = since.current
    if (start === null) return
    const end = playingNow.current ? now : Math.min(now, until.current)
    const passed = end - start > SLEPT_AFTER_MS ? WRITE_EVERY_MS : end - start
    onPassed(Math.max(0, passed), new Date(now))
    since.current = playingNow.current || now < until.current ? now : null
  }, [onPassed])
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
