import { ofOneVoice, type MarkRef } from '@/features/edit-score'
import { staffLayer } from '@/entities/piece'
import type { Tick } from '@piano/music'
import type { StaffId } from '@piano/music/notation'
import type { Marked, ScoreLayout } from '@piano/ui/score'
import type { SystemBars } from './system-music'

export const isCurve = (kind: string) => kind.startsWith('tie') || kind === 'slur'

export const centreOf = (box: { readonly left: number; readonly right: number }) =>
  (box.left + box.right) / 2

export const markRef = (system: SystemBars, mark: Marked): MarkRef => ({
  layer: staffLayer(mark.staff),
  tick: system.start + mark.tick,
  kind: mark.kind,
  ...(mark.voice && ofOneVoice(mark.kind) ? { voice: mark.voice } : {}),
  ...(mark.to === undefined ? {} : { to: system.start + mark.to }),
  ...(mark.curve ? { curve: mark.curve } : {}),
})

export const tickNear = (layout: ScoreLayout, staff: StaffId, x: number): Tick | undefined =>
  (layout.columns ?? [])
    .filter((column) => column.staff === staff)
    .toSorted((a, b) => Math.abs(centreOf(a) - x) - Math.abs(centreOf(b) - x))[0]?.tick
