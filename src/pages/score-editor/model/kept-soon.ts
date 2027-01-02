import { pointerDown } from '@piano/ui/lib'

const STILL_MS = 150

export interface KeptSoon<Value> {
  readonly later: (value: Value) => void
  readonly now: () => void
  readonly drop: () => void
  readonly waits: () => boolean
}

export function keptSoon<Value>(
  keep: (value: Value) => void,
  inHand: () => boolean = pointerDown,
): KeptSoon<Value> {
  let waiting: { readonly value: Value } | null = null
  let still: ReturnType<typeof setTimeout> | undefined
  const wait = () => {
    clearTimeout(still)
    still = setTimeout(() => (inHand() ? wait() : now()), STILL_MS)
  }
  const now = () => {
    clearTimeout(still)
    if (waiting === null) return
    const { value } = waiting
    waiting = null
    keep(value)
  }
  return {
    later: (value) => {
      waiting = { value }
      wait()
    },
    now,
    drop: () => {
      clearTimeout(still)
      waiting = null
    },
    waits: () => waiting !== null,
  }
}
