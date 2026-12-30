import { matches, type Combo, type KeyPress } from './combo'

export type Shortcut =
  | {
      readonly label: string
      readonly combo: Combo
      readonly repeat?: boolean
      readonly hidden?: boolean
      run(): void
    }
  | {
      readonly label: string
      readonly shown: readonly string[]
      readonly drag?: string
      readonly run?: () => void
    }

export const isBound = (shortcut: Shortcut): shortcut is Extract<Shortcut, { combo: Combo }> =>
  'combo' in shortcut

export type ShortcutScope = 'screen' | 'view' | 'piano' | 'app'

export interface ShortcutGroup {
  readonly name: string
  readonly scope: ShortcutScope
  shortcuts(): readonly Shortcut[]
}

export interface ShortcutRegistry {
  add(group: ShortcutGroup): () => void
  relabelled(): void
  find(press: KeyPress, mac: boolean): Extract<Shortcut, { combo: Combo }> | null
  groups(): readonly ShortcutGroup[]
  subscribe(listener: () => void): () => void
}

export function createShortcutRegistry(): ShortcutRegistry {
  let groups: readonly ShortcutGroup[] = []
  const listeners = new Set<() => void>()
  const set = (next: readonly ShortcutGroup[]) => {
    groups = next
    for (const listener of listeners) listener()
  }
  return {
    add(group) {
      set([...groups, group])
      return () => set(groups.filter((other) => other !== group))
    },
    relabelled: () => set([...groups]),
    find(press, mac) {
      for (const group of groups.toReversed()) {
        for (const shortcut of group.shortcuts()) {
          if (isBound(shortcut) && matches(press, shortcut.combo, mac)) return shortcut
        }
      }
      return null
    },
    groups: () => groups,
    subscribe(listener) {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
  }
}
