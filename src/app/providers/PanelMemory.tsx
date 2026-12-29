import { useMemo, type ReactNode } from 'react'
import { useRouter } from '@tanstack/react-router'
import { useStore } from 'zustand'
import { PanelMemoryContext, type PanelMemory as Memory } from '@piano/ui'
import { selectHiddenPanels, selectPanelWindows, withHidden } from '@/entities/views'

export function PanelMemory({ children }: { children: ReactNode }) {
  const { views } = useRouter().options.context
  const hidden = useStore(views, selectHiddenPanels)
  const windows = useStore(views, selectPanelWindows)
  const memory = useMemo<Memory>(
    () => ({
      hidden,
      hide: (panels, next) =>
        views.setState(({ hiddenPanels }) => ({
          hiddenPanels: withHidden(hiddenPanels, panels, next),
        })),
      sizeOf: (panel) => views.getState().panelSizes[panel],
      remember: (panel, size) =>
        views.setState(({ panelSizes }) => ({ panelSizes: { ...panelSizes, [panel]: size } })),
      windowOf: (panel) => windows[panel],
      place: (panel, window) =>
        views.setState(({ panelWindows }) => ({
          panelWindows: { ...panelWindows, [panel]: window },
        })),
    }),
    [views, hidden, windows],
  )
  return <PanelMemoryContext value={memory}>{children}</PanelMemoryContext>
}
