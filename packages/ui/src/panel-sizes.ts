import { createContext } from 'react'

export interface PanelSizes {
  sizeOf(panel: string): number | undefined
  remember(panel: string, size: number): void
}

export const PanelSizesContext = createContext<PanelSizes>({
  sizeOf: () => undefined,
  remember: () => undefined,
})
