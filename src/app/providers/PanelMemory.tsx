import { useMemo, type ReactNode } from 'react'
import { useRouter } from '@tanstack/react-router'
import { useStore } from 'zustand'
import { PanelMemoryContext, type PanelMemory as Memory } from '@piano/ui'
import { selectHiddenPanels, withHidden } from '@/entities/views'

export function PanelMemory({ children }: { children: ReactNode }) {
  const { views } = useRouter().options.context
  const hidden = useStore(views, selectHiddenPanels)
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
    }),
    [views, hidden],
  )
  return <PanelMemoryContext value={memory}>{children}</PanelMemoryContext>
}
