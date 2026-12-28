import { use, useEffect, useLayoutEffect, useRef, useSyncExternalStore } from 'react'
import { comboKeys } from './combo'
import { isBound, type Shortcut, type ShortcutGroup, type ShortcutScope } from './registry'
import { ShortcutsContext } from './shortcuts-context'

const NO_GROUPS: readonly ShortcutGroup[] = []
const NEVER = () => () => {}

export function useShortcuts(
  name: string,
  shortcuts: readonly Shortcut[],
  { enabled = true, scope = 'screen' }: { enabled?: boolean; scope?: ShortcutScope } = {},
): void {
  const registry = use(ShortcutsContext)?.registry
  const latest = useRef(shortcuts)
  useLayoutEffect(() => {
    latest.current = shortcuts
  })
  const listed = JSON.stringify(
    shortcuts.map((shortcut) => [
      shortcut.label,
      isBound(shortcut) ? shortcut.combo : shortcut.shown,
    ]),
  )
  useEffect(() => {
    if (!enabled || !registry) return
    return registry.add({ name, scope, shortcuts: () => latest.current })
  }, [registry, enabled, name, scope])
  useEffect(() => {
    registry?.relabelled()
  }, [registry, listed])
}

export const useShortcutsPlatform = (): boolean => use(ShortcutsContext)?.mac ?? false

interface ListedShortcuts {
  readonly name: string
  readonly rows: readonly { readonly label: string; readonly keys: readonly string[] }[]
}

const SCOPES: readonly ShortcutScope[] = ['screen', 'view', 'piano', 'app']

export function useListedShortcuts(): readonly ListedShortcuts[] {
  const shortcuts = use(ShortcutsContext)
  const groups = useSyncExternalStore(
    shortcuts?.registry.subscribe ?? NEVER,
    shortcuts?.registry.groups ?? (() => NO_GROUPS),
  )
  const mac = shortcuts?.mac ?? false
  const listed = new Map<string, Map<string, readonly string[]>>()
  for (const scope of SCOPES) {
    for (const group of groups.filter((other) => other.scope === scope)) {
      const rows = listed.get(group.name) ?? new Map<string, readonly string[]>()
      for (const shortcut of group.shortcuts()) {
        if (!isBound(shortcut)) rows.set(shortcut.label, shortcut.shown)
        else if (!shortcut.hidden) rows.set(shortcut.label, comboKeys(shortcut.combo, mac))
      }
      listed.set(group.name, rows)
    }
  }
  return [...listed].map(([name, rows]) => ({
    name,
    rows: [...rows].map(([label, keys]) => ({ label, keys })),
  }))
}

export interface RunnableShortcut {
  readonly label: string
  readonly keys: readonly string[]
  run(): void
}

const RUNNABLE: readonly ShortcutScope[] = ['screen', 'view', 'app']

export function useRunnableShortcuts(): readonly RunnableShortcut[] {
  const shortcuts = use(ShortcutsContext)
  const groups = useSyncExternalStore(
    shortcuts?.registry.subscribe ?? NEVER,
    shortcuts?.registry.groups ?? (() => NO_GROUPS),
  )
  const mac = shortcuts?.mac ?? false
  const found = new Map<string, RunnableShortcut>()
  for (const scope of RUNNABLE)
    for (const group of groups.filter((other) => other.scope === scope))
      for (const shortcut of group.shortcuts())
        if (
          !found.has(shortcut.label) &&
          (isBound(shortcut) ? !shortcut.hidden : shortcut.run !== undefined)
        )
          found.set(shortcut.label, {
            label: shortcut.label,
            keys: isBound(shortcut) ? comboKeys(shortcut.combo, mac) : shortcut.shown,
            run: () =>
              group
                .shortcuts()
                .find((each) => each.label === shortcut.label)
                ?.run?.(),
          })
  return [...found.values()]
}
