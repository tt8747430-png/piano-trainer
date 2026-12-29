import { useInsertionEffect } from 'react'

const ROOM = '--side-panel'

const standing = new Set<symbol>()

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
}
