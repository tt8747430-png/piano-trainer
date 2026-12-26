import type { RouterHistory } from '@tanstack/react-router'
import { entriesOf, screenBefore } from './up-context'

const KEY = 'pt-sign-in-return'

export function keepSignInReturn(history: RouterHistory): void {
  const before = screenBefore(history)
  if (before === null) return
  try {
    sessionStorage.setItem(KEY, entriesOf(history).get(before) ?? '')
  } catch {
    return
  }
}

export function takeSignInReturn(): string | null {
  try {
    const kept = sessionStorage.getItem(KEY)
    sessionStorage.removeItem(KEY)
    return kept || null
  } catch {
    return null
  }
}
