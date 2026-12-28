import type { Hand, Tick } from '@piano/music'
import type { PerformanceNote } from '@piano/music/arrangement'

export interface PlayedMusic {
  readonly notes: readonly PerformanceNote[]
  readonly tick: () => Tick
  readonly perSecond: number
  readonly playing: boolean
  readonly resting?: Hand | undefined
}
