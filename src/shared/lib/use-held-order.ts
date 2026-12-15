import { useState } from 'react'
import { reconcileHeldOrder } from './order'

interface HeldOrder<T> {
  readonly order: readonly T[]
  readonly hold: (next: readonly T[]) => void
}

export function useHeldOrder<T>(ids: readonly T[]): HeldOrder<T> {
  const [held, hold] = useState<readonly T[] | null>(null)
  if (held === null) return { order: ids, hold }
  const { order, settled } = reconcileHeldOrder(held, ids)
  if (settled) {
    hold(null)
    return { order: ids, hold }
  }
  return { order, hold }
}
