import { useLocation } from '@tanstack/react-router'
import { useEffect, useMemo, useRef, useState } from 'react'
import {
  playedKey,
  useProgress,
  useProgressStoreApi,
  type PlayedRun,
  type TrainerRecord,
} from '@/entities/progress'
import { recordPlayedRun } from '@/features/progress'
import type { PracticePlayer, PracticeView } from '@/widgets/player'
import type { StaffStep } from '@piano/music'
import type { Performance } from '@piano/music/arrangement'
import { rhythmResult } from './rhythm-result'
import { playedSteps, unplayedBars } from './run-music'

interface ShownRun {
  readonly run: PlayedRun
  readonly best: number | null
  readonly fastestClean: number
  readonly attempt: number
}

export interface PlayedRunRecord {
  readonly shown: ShownRun | null
  dismiss(): void
  again(change?: () => void): void
}

const NO_CHORDS: readonly (readonly StaffStep[])[] = []

export function usePlayedRun({
  title,
  view,
  player,
  performance,
  chords = NO_CHORDS,
}: {
  title: string
  view: Pick<PracticeView, 'mode'>
  player: Pick<PracticePlayer, 'practice' | 'feedback' | 'tempo'>
  performance: Performance
  chords?: readonly (readonly StaffStep[])[]
}): PlayedRunRecord {
  const { practice } = player
  const tempo = Math.round(player.tempo)
  const { finishes, hands, mine } = practice.state
  const tapped =
    view.mode === 'rhythm' && practice.state.outcome === 'finished' ? practice.rhythm : null
  const waited = player.feedback?.kind === 'finished' ? player.feedback : null
  const played = useMemo(() => {
    const by = { hands, mine }
    if (tapped) return { title, tempo, chords: [], ...rhythmResult(performance, tapped, by) }
    if (waited === null) return null
    const steps = playedSteps(waited.bars, waited.slips, waited.pauses)
    return {
      title,
      tempo,
      steps,
      unplayed: unplayedBars(performance, by, (bar) => waited.played[bar] !== undefined),
      chords: chords.length === steps.length ? chords : [],
      accuracy: waited.score,
    }
  }, [tapped, waited, title, tempo, performance, chords, hands, mine])
  const store = useProgressStoreApi()
  const location = useLocation()
  const key = playedKey(location.pathname, location.searchStr)
  const [ended, setEnded] = useState<{
    readonly finishes: number
    readonly before: TrainerRecord | undefined
  } | null>(null)
  if (played !== null && ended?.finishes !== finishes)
    setEnded({ finishes, before: store.getState().trainers[key] })
  const [left, setLeft] = useState(-1)
  const kept = useRef(-1)
  useEffect(() => {
    if (played === null || ended === null || kept.current === ended.finishes) return
    kept.current = ended.finishes
    recordPlayedRun(store, key, { ...played, href: location.href }, new Date())
  }, [played, ended, store, key, location.href])
  const latest = useProgress((state) => state.history[0])
  const runs = useProgress((state) => state.trainers[key]?.runs ?? 0)
  const shown =
    ended !== null &&
    left !== ended.finishes &&
    latest?.kind === 'played' &&
    runs === (ended.before?.runs ?? 0) + 1
      ? {
          run: latest,
          best: ended.before ? ended.before.best : null,
          fastestClean: ended.before?.fastestClean ?? 0,
          attempt: runs,
        }
      : null
  const dismiss = () => {
    if (ended) setLeft(ended.finishes)
  }
  return {
    shown,
    dismiss,
    again: (change) => {
      dismiss()
      change?.()
      practice.play()
    },
  }
}
