import type { ReactNode } from 'react'

export interface Asking {
  readonly title: string
  readonly body: ReactNode
  readonly action: string
  readonly destructive?: boolean
  readonly typed?: string
}

interface Pending extends Asking {
  readonly answer: (yes: boolean) => void
}

let pending: Pending | null = null
const listeners = new Set<() => void>()
const changed = () => {
  for (const listener of listeners) listener()
}

export function confirm(asking: Asking): Promise<boolean> {
  pending?.answer(false)
  return new Promise((resolve) => {
    pending = { ...asking, answer: resolve }
    changed()
  })
}

export const confirmQueue = {
  current: (): Pending | null => pending,
  subscribe(onChange: () => void) {
    listeners.add(onChange)
    return () => listeners.delete(onChange)
  },
  answer(yes: boolean) {
    const asked = pending
    pending = null
    changed()
    asked?.answer(yes)
  },
}
