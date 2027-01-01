import type { RouterHistory } from '@tanstack/react-router'
import { safeLocalStorage } from './safe-storage'
import { entriesOf, screenBefore } from './up-context'

const KEY = 'pt-sign-in-return'

export function keepSignInReturn(history: RouterHistory): void {
  const before = screenBefore(history)
  const address = before === null ? null : entriesOf(history).get(before)
  if (address) safeLocalStorage().setItem(KEY, address)
  else safeLocalStorage().removeItem(KEY)
}

export function takeSignInReturn(): string | null {
  const kept = safeLocalStorage().getItem(KEY)
  safeLocalStorage().removeItem(KEY)
  return kept
}
