import type {
  RegisteredRouter,
  RouterHistory,
  ValidateNavigateOptions,
} from '@tanstack/react-router'

export type Up = ValidateNavigateOptions

export function up<TOptions>(options: ValidateNavigateOptions<RegisteredRouter, TOptions>): Up
export function up(options: ValidateNavigateOptions): Up {
  return options
}

export type FindUp = () => Up | null | Promise<Up | null>

const seen = new WeakMap<RouterHistory, Map<number, string | null>>()

export function entriesOf(history: RouterHistory): Map<number, string | null> {
  const known = seen.get(history)
  if (known) return known
  const entries = new Map<number, string | null>()
  seen.set(history, entries)
  return entries
}

export function screenBefore(history: RouterHistory): number | null {
  const entries = entriesOf(history)
  for (let index = history.location.state.__TSR_index - 1; index >= 0; index -= 1) {
    const href = entries.get(index)
    if (href === undefined) return null
    if (href !== null) return index
  }
  return null
}

export function forgetScreens(history: RouterHistory, ...prefixes: readonly string[]): void {
  const entries = entriesOf(history)
  for (const [index, href] of entries) {
    const path = href?.split(/[?#]/, 1)[0]
    if (path && prefixes.some((prefix) => path === prefix || path.startsWith(`${prefix}/`)))
      entries.set(index, null)
  }
}
