import { use, useEffect, useLayoutEffect, useRef, useSyncExternalStore } from 'react'
import { comboKeys, type KeyPress } from './combo'
import { isBound, type Shortcut, type ShortcutGroup, type ShortcutScope } from './registry'
import { ShortcutsContext } from './shortcuts-context'
import { useCapWords } from './use-cap-words'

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
      isBound(shortcut) ? shortcut.combo : [shortcut.shown, shortcut.drag],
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

export function useShortcutAt(): (press: KeyPress) => string | null {
  const shortcuts = use(ShortcutsContext)
  return (press) => shortcuts?.registry.find(press, shortcuts.mac)?.label ?? null
}

interface ListedKeys {
  readonly keys: readonly string[]
  readonly drag?: string
}

interface ListedShortcuts {
  readonly name: string
  readonly rows: readonly (ListedKeys & { readonly label: string })[]
}

const SCOPES: readonly ShortcutScope[] = ['screen', 'view', 'piano', 'app']

export function useListedShortcuts(): readonly ListedShortcuts[] {
  const shortcuts = use(ShortcutsContext)
  const groups = useSyncExternalStore(
    shortcuts?.registry.subscribe ?? NEVER,
    shortcuts?.registry.groups ?? (() => NO_GROUPS),
  )
  const mac = shortcuts?.mac ?? false
  const word = useCapWords()
  const listed = new Map<string, Map<string, ListedKeys>>()
  for (const scope of SCOPES) {
    for (const group of groups.filter((other) => other.scope === scope)) {
      const rows = listed.get(group.name) ?? new Map<string, ListedKeys>()
      for (const shortcut of group.shortcuts()) {
        if (!isBound(shortcut))
          rows.set(shortcut.label, { keys: shortcut.shown.map(word), drag: shortcut.drag })
        else if (!shortcut.hidden)
          rows.set(shortcut.label, { keys: comboKeys(shortcut.combo, mac).map(word) })
      }
      listed.set(group.name, rows)
    }
  }
  return [...listed].map(([name, rows]) => ({
    name,
    rows: [...rows].map(([label, keys]) => ({ label, ...keys })),
  }))
}

interface RunnableShortcut {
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
  const word = useCapWords()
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
            keys: (isBound(shortcut) ? comboKeys(shortcut.combo, mac) : shortcut.shown).map(word),
            run: () =>
              group
                .shortcuts()
                .find((each) => each.label === shortcut.label)
                ?.run?.(),
          })
  return [...found.values()]
}
