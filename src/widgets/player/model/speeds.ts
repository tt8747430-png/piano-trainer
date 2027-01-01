import { TEMPO_RANGE } from '@/shared/lib/schedule'

export const SLOWER = 0.7
const SPEED_RANGE = { min: 50, max: 200, step: 5 } as const

export const speedTempo = (ownTempo: number, share: number): number =>
  Math.min(TEMPO_RANGE.max, Math.max(TEMPO_RANGE.min, Math.round(ownTempo * share)))

export function stepTempo(tempo: number, ownTempo: number, by: -1 | 1): number {
  const { min, max, step } = SPEED_RANGE
  const end = by > 0 ? max : min
  const share = (tempo / ownTempo) * 100
  let mark = by > 0 ? Math.floor(share / step) + 1 : Math.ceil(share / step) - 1
  for (;;) {
    const percent = Math.min(max, Math.max(min, mark * step))
    const next = speedTempo(ownTempo, percent / 100)
    if (Math.sign(next - tempo) === by) return next
    if (percent === end) return tempo
    mark += by
  }
}
