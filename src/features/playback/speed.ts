import type { SpeedUp } from '@/shared/lib/schedule'

const STEP = 5

export function speedUp(tempo: number, ownTempo: number, percent = STEP): SpeedUp | undefined {
  return tempo < ownTempo
    ? { step: Math.max(1, Math.round((ownTempo * percent) / 100)), until: ownTempo }
    : undefined
}
