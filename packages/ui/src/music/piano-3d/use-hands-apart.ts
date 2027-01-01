import type { KeyRange } from '@piano/music'
import { useMemo, useState } from 'react'
import type { KeyStates } from '../piano-keyboard/key-look'
import { standsApart, standsIn, type Choreography } from './choreography'

export function useHandsApart({
  hands,
  choreography,
  states,
  fits: { from, to },
}: {
  readonly hands: boolean
  readonly choreography: Choreography | null
  readonly states: KeyStates
  readonly fits: KeyRange
}): number {
  const standing = useMemo(
    () => (hands && !choreography ? standsApart(standsIn(states)) : 0),
    [hands, choreography, states],
  )
  const [widest, setWidest] = useState({ from, to, apart: standing })
  const moved = widest.from !== from || widest.to !== to
  const apart = moved ? standing : Math.max(widest.apart, standing)
  if (moved || apart !== widest.apart) setWidest({ from, to, apart })
  if (!hands) return 0
  return choreography ? choreography.apart : apart
}
