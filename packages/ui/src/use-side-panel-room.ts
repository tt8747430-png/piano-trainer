import { useInsertionEffect, useLayoutEffect, useSyncExternalStore } from 'react'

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
    const root = document.documentElement.style
    standing.add(panel)
    root.setProperty(ROOM, `var(--panel-side, ${width}px)`)
    return () => {
      standing.delete(panel)
      if (standing.size === 0) root.removeProperty(ROOM)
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
