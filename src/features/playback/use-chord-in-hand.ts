import { useEffect, useState } from 'react'
import type { Midi } from '@piano/music'
import { useServices } from '@/shared/lib/services'
import { EMPTY_HAND, handAfter } from './model/chord-in-hand'

export function useChordInHand(): readonly Midi[] {
  const { midi } = useServices()
  const [hand, setHand] = useState(EMPTY_HAND)
  useEffect(() => midi?.onNote((event) => setHand((now) => handAfter(now, event))), [midi])
  return hand.shown
}
