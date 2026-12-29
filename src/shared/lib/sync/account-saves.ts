import { unguarded } from '../safe-storage'

const OWNER_KEY = 'pt-sync-account'
const ASIDE = 'pt-aside.'

export type Entered = 'same' | 'switched' | 'noRoom'

export interface AccountSaves {
  owner(): string | null
  enter(account: string): Entered
  forget(): void
  aside(key: string): string[]
}

const keysOf = (storage: Storage): string[] =>
  Array.from({ length: storage.length }, (_, at) => storage.key(at)).filter((key) => key !== null)

export function accountSaves(storage: Storage, names: readonly string[]): AccountSaves {
  const raw = unguarded(storage)
  const isSave = (key: string) => names.some((name) => key === name || key.startsWith(`${name}.`))
  const placeOf = (account: string) => `${ASIDE}${account}.`

  const move = (from: string, to: string) => {
    const value = storage.getItem(from)
    if (value === null) return
    storage.removeItem(from)
    try {
      raw.setItem(to, value)
    } catch (error) {
      storage.setItem(from, value)
      throw error
    }
  }
  const moveAll = (moves: readonly (readonly [string, string])[]): boolean => {
    const moved: (readonly [string, string])[] = []
    try {
      for (const [from, to] of moves) {
        move(from, to)
        moved.push([from, to])
      }
      return true
    } catch {
      for (const [from, to] of moved.reverse()) move(to, from)
      return false
    }
  }

  const owner = () => storage.getItem(OWNER_KEY)
  return {
    owner,
    enter: (account) => {
      const was = owner()
      if (was === account) return 'same'
      if (was !== null) {
        const keys = keysOf(raw)
        const theirs = placeOf(account)
        const out = keys.filter(isSave).map((key) => [key, `${placeOf(was)}${key}`] as const)
        const back = keys
          .filter((key) => key.startsWith(theirs))
          .map((key) => [key, key.slice(theirs.length)] as const)
        if (!moveAll([...out, ...back])) return 'noRoom'
      }
      storage.setItem(OWNER_KEY, account)
      return was === null ? 'same' : 'switched'
    },
    forget: () => storage.removeItem(OWNER_KEY),
    aside: (key) =>
      keysOf(raw)
        .filter((each) => each.startsWith(ASIDE) && each.endsWith(`.${key}`))
        .flatMap((each) => raw.getItem(each) ?? []),
  }
}
