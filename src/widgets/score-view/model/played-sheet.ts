import { createContext, use } from 'react'
import type { BarRange } from '@/features/playback'
import type { LayoutFormat, SheetHeader } from '@/entities/piece'
import type { Tick } from '@piano/music'
import type { Performance } from '@piano/music/arrangement'
import type {
  NotationLayout,
  Score,
  ScoreAnnotation,
  StaffId,
  StaffLabels,
} from '@piano/music/notation'
import type { VerdictMark } from '@piano/ui/music'
import type { Picked } from '@piano/ui/score'

export interface SheetMusic {
  readonly title: string
  readonly performance: Performance
  readonly headings?: readonly string[]
  readonly credits?: SheetHeader | undefined
  readonly layout?: LayoutFormat | undefined
  readonly laidOut?: NotationLayout | undefined
  readonly piano?: boolean
  readonly staffNames?: readonly (string | undefined)[]
}

export interface PlayedAt {
  readonly current: number
  readonly playing: boolean
  readonly ahead?: (() => readonly number[]) | undefined
  readonly clock?: (() => Tick | null) | null | undefined
  readonly shown?: boolean
  readonly recording?: boolean | undefined
}

export interface PlayheadAt extends PlayedAt {
  readonly shown: boolean
}

export interface PlayedSheet {
  readonly score: Score
  readonly performance: Performance
  readonly staves: readonly StaffId[]
  readonly labels: StaffLabels
  readonly systemNames: { readonly first: StaffLabels; readonly later: StaffLabels }
  readonly tempos: readonly (number | undefined)[]
  readonly headings: readonly string[]
  readonly chordSymbols: boolean
  readonly fingers: boolean
  readonly names: boolean
  readonly positions: boolean
  readonly muted: StaffId | undefined
  readonly verdicts: ReadonlyMap<string, VerdictMark> | undefined
  readonly annotations: readonly ScoreAnnotation[] | undefined
  readonly loop: BarRange | null
  readonly washed: readonly number[] | undefined
  readonly covered: ReadonlySet<number> | undefined
  readonly coveredFrom: Tick | undefined
  readonly weak: readonly BarRange[] | undefined
  readonly onJump: (beatGroup: number) => void
  readonly onPick: (picked: Picked) => void
  readonly onLoopChange: (loop: BarRange) => void
  readonly onSectionLoop: ((loop: BarRange | null) => void) | undefined
  readonly onChoose: (bar: number, extend: boolean) => void
}

export const PlayedSheetGiven = createContext<PlayedSheet | null>(null)

export function usePlayedSheet(): PlayedSheet {
  const played = use(PlayedSheetGiven)
  if (!played) throw new Error('usePlayedSheet was called outside <PlayableScore>')
  return played
}
