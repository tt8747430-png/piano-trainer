import { useInsertionEffect, useLayoutEffect, useSyncExternalStore } from 'react'
import { clearOnSized, setOnSized } from './panel-size'

const ROOM = '--side-panel'

const standing = new Set<symbol>()
const shown = new Set<symbol>()
const watchers = new Set<() => void>()

const tell = () => watchers.forEach((watcher) => watcher())

function watch(watcher: () => void) {
  watchers.add(watcher)
  return () => {
    watchers.delete(watcher)
  }
}

export function useSidePanelRoom(stands: boolean, width: number): void {
  useInsertionEffect(() => {
    if (!stands) return
    const panel = Symbol(ROOM)
    standing.add(panel)
    setOnSized('side', ROOM, `var(--panel-side, ${width}px)`)
    return () => {
      standing.delete(panel)
      if (standing.size === 0) clearOnSized('side', ROOM)
    }
  }, [stands, width])
  useLayoutEffect(() => {
    if (!stands) return
    const panel = Symbol(ROOM)
    shown.add(panel)
    tell()
    return () => {
      shown.delete(panel)
      tell()
    }
  }, [stands])
}

export const useSidePanelStands = () =>
  useSyncExternalStore(
    watch,
    () => shown.size > 0,
    () => false,
  )
