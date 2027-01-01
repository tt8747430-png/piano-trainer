import type { SpeedUp } from '@/shared/lib/schedule'

const STEP = 5

export const isCleanPass = (slips: Readonly<Partial<Record<number, number>>> | null): boolean =>
  slips !== null && Object.values(slips).every((count) => !count)

export function speedUp(tempo: number, ownTempo: number, percent = STEP): SpeedUp | undefined {
  return tempo < ownTempo
    ? { step: Math.max(1, Math.round((ownTempo * percent) / 100)), until: ownTempo }
    : undefined
}
