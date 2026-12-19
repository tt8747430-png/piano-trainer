import { isRecord } from '@/shared/lib'

export interface Difference {
  readonly at: string
  readonly was: unknown
  readonly now: unknown
}

const ABSENT = Symbol('absent')

const shown = (value: unknown): unknown => (value === ABSENT ? '(absent)' : value)

const step = (at: string, key: string | number): string =>
  typeof key === 'number'
    ? `${at}[${key}]`
    : /^[A-Za-z_$][\w$]*$/.test(key)
      ? `${at}.${key}`
      : `${at}[${JSON.stringify(key)}]`

const keysOf = (a: Readonly<Record<string, unknown>>, b: Readonly<Record<string, unknown>>) => [
  ...new Set([...Object.keys(a), ...Object.keys(b)]),
]

function differenceAt(was: unknown, now: unknown, at: string): Difference | null {
  if (Object.is(was, now)) return null
  if (Array.isArray(was) && Array.isArray(now)) {
    for (let i = 0; i < Math.max(was.length, now.length); i++) {
      const found = differenceAt(
        i < was.length ? was[i] : ABSENT,
        i < now.length ? now[i] : ABSENT,
        step(at, i),
      )
      if (found) return found
    }
    return null
  }
  if (isRecord(was) && isRecord(now) && !Array.isArray(was) && !Array.isArray(now)) {
    for (const key of keysOf(was, now)) {
      const found = differenceAt(
        Object.hasOwn(was, key) ? was[key] : ABSENT,
        Object.hasOwn(now, key) ? now[key] : ABSENT,
        step(at, key),
      )
      if (found) return found
    }
    return null
  }
  return { at, was: shown(was), now: shown(now) }
}

export const firstDifference = (was: unknown, now: unknown): Difference | null =>
  differenceAt(was, now, 'body')
