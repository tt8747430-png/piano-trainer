import type { RouterHistory, ValidateNavigateOptions } from '@tanstack/react-router'
import { createContext } from 'react'

export type Up = ValidateNavigateOptions

export type FindUp = () => Up | null | Promise<Up | null>

export const UpContext = createContext<FindUp>(() => ({ to: '/' }))

const seen = new WeakMap<RouterHistory, Map<number, string | null>>()

export function entriesOf(history: RouterHistory): Map<number, string | null> {
  const known = seen.get(history)
  if (known) return known
  const entries = new Map<number, string | null>()
  seen.set(history, entries)
  return entries
}

export function forgetScreens(history: RouterHistory, ...prefixes: readonly string[]): void {
  const entries = entriesOf(history)
  for (const [index, path] of entries) {
    if (path && prefixes.some((prefix) => path === prefix || path.startsWith(`${prefix}/`)))
      entries.set(index, null)
  }
}
