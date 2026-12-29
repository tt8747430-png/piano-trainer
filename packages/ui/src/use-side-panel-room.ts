import { useInsertionEffect } from 'react'

const ROOM = '--side-panel'
const SIDE_PANEL_WIDTH = '22rem'

const standing = new Set<symbol>()

export function useSidePanelRoom(stands: boolean): void {
  useInsertionEffect(() => {
    if (!stands) return
    const panel = Symbol(ROOM)
    const root = document.documentElement.style
    standing.add(panel)
    root.setProperty(ROOM, SIDE_PANEL_WIDTH)
    return () => {
      standing.delete(panel)
      if (standing.size === 0) root.removeProperty(ROOM)
    }
  }, [stands])
}
