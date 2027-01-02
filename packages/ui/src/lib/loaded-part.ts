import { createElement, useSyncExternalStore, type ComponentType, type ReactNode } from 'react'

type Loaded<Part> = { readonly part: Part } | { readonly error: unknown }

interface LoadedPartProps<Props> {
  readonly props: Props
  readonly waiting?: ReactNode
}

export function loadedPart<Props extends object>(
  load: () => Promise<ComponentType<Props>>,
): (shown: LoadedPartProps<Props>) => ReactNode {
  let loaded: Loaded<ComponentType<Props>> | undefined
  let coming = false
  const shown = new Set<() => void>()

  function arrive(next: Loaded<ComponentType<Props>>) {
    loaded = next
    coming = false
    for (const show of shown) show()
  }

  function start() {
    if (coming || loaded) return
    coming = true
    load().then(
      (part) => arrive({ part }),
      (error: unknown) => arrive({ error }),
    )
  }

  function subscribe(show: () => void) {
    shown.add(show)
    return () => {
      shown.delete(show)
      if (shown.size === 0 && loaded && 'error' in loaded) loaded = undefined
    }
  }

  return function LoadedPart({ props, waiting = null }) {
    const now = useSyncExternalStore(subscribe, () => loaded)
    start()
    if (!now) return waiting
    if ('error' in now) throw now.error
    return createElement(now.part, props)
  }
}
