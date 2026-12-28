import { useMemo, type ReactNode } from 'react'
import { useRouter } from '@tanstack/react-router'
import { PanelSizesContext, type PanelSizes as Sizes } from '@piano/ui'

export function PanelSizes({ children }: { children: ReactNode }) {
  const { views } = useRouter().options.context
  const sizes = useMemo<Sizes>(
    () => ({
      sizeOf: (panel) => views.getState().panelSizes[panel],
      remember: (panel, size) =>
        views.setState(({ panelSizes }) => ({ panelSizes: { ...panelSizes, [panel]: size } })),
    }),
    [views],
  )
  return <PanelSizesContext value={sizes}>{children}</PanelSizesContext>
}
