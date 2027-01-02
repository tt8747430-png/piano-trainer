import type { Midi } from './pitch'

const STEADY = 2
const ATTACK = 2
const QUIET = 0.01

export interface Hearing {
  readonly key: Midi | null
  readonly held: number
  readonly sounding: Midi | null
  readonly floor: number
  readonly rising: boolean
}

export const NOTHING_HEARD: Hearing = {
  key: null,
  held: 0,
  sounding: null,
  floor: 0,
  rising: false,
}

export function levelOf(samples: Float32Array): number {
  if (samples.length === 0) return 0
  let power = 0
  for (const sample of samples) power += sample * sample
  return Math.sqrt(power / samples.length)
}

export function hear(
  before: Hearing,
  reading: Midi | null,
  level: number,
): { readonly hearing: Hearing; readonly onset: Midi | null } {
  if (level < QUIET) return { hearing: NOTHING_HEARD, onset: null }
  const rising = before.rising && level > before.floor
  const floor = rising ? level : Math.min(before.floor, level)
  if (reading === null)
    return { hearing: { ...before, key: null, held: 0, floor, rising }, onset: null }
  const held = reading === before.key ? before.held + 1 : 1
  if (reading === before.sounding) {
    const struck = !rising && level >= before.floor * ATTACK
    return {
      hearing: {
        key: reading,
        held,
        sounding: reading,
        floor: struck ? level : floor,
        rising: struck || rising,
      },
      onset: struck ? reading : null,
    }
  }
  if (held < STEADY) return { hearing: { ...before, key: reading, held }, onset: null }
  return {
    hearing: { key: reading, held, sounding: reading, floor: level, rising: true },
    onset: reading,
  }
}
