import type { NoteParam } from '@/shared/lib/music'
import type { IntervalWay } from '@/shared/lib/schedule'
import type { RowInterval } from './interval-rows'

export const INTERVAL_PLAY_WAYS = [
  'up',
  'down',
  'together',
] as const satisfies readonly IntervalWay[]

export interface IntervalView {
  readonly root: NoteParam
  readonly way: IntervalWay
  readonly iv: RowInterval
}
