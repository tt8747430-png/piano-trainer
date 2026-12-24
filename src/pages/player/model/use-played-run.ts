import { useLocation } from '@tanstack/react-router'
import { useEffect, useRef, useState } from 'react'
import {
  useProgress,
  useProgressStoreApi,
  type PlayedResult,
  type PlayedRun,
} from '@/entities/progress'
import { recordPlayedRun } from '@/features/progress'
import { playedKey } from './run-music'

export interface ShownRun {
  readonly run: PlayedRun
  readonly best: number | null
  readonly attempt: number
}

export interface PlayedRunRecord {
  readonly shown: ShownRun | null
  dismiss(): void
}

export function usePlayedRun(
  pass: number,
  played: Omit<PlayedResult, 'href'> | null,
): PlayedRunRecord {
  const store = useProgressStoreApi()
  const location = useLocation()
  const key = playedKey(location.pathname, location.searchStr)
  const [ended, setEnded] = useState<{
    readonly pass: number
    readonly before: { readonly best: number; readonly runs: number } | undefined
  } | null>(null)
  if (played !== null && ended?.pass !== pass)
    setEnded({ pass, before: store.getState().trainers[key] })
  const [left, setLeft] = useState(-1)
  const kept = useRef(-1)
  useEffect(() => {
    if (played === null || ended === null || kept.current === ended.pass) return
    kept.current = ended.pass
    recordPlayedRun(store, key, { ...played, href: location.href }, new Date())
  }, [played, ended, store, key, location.href])
  const latest = useProgress((state) => state.history[0])
  const runs = useProgress((state) => state.trainers[key]?.runs ?? 0)
  const shown =
    ended !== null &&
    left !== ended.pass &&
    latest?.kind === 'played' &&
    runs === (ended.before?.runs ?? 0) + 1
      ? { run: latest, best: ended.before ? ended.before.best : null, attempt: runs }
      : null
  return {
    shown,
    dismiss: () => {
      if (ended) setLeft(ended.pass)
    },
  }
}
