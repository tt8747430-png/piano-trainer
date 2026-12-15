import { createContext, useContext } from 'react'

export interface ScaleSettingsSheet {
  readonly open: boolean
  readonly onOpenChange: (open: boolean) => void
}

const ScaleSettingsContext = createContext<ScaleSettingsSheet>({
  open: false,
  onOpenChange: () => {},
})

export const ScaleSettingsProvider = ScaleSettingsContext.Provider
export const useScaleSettingsSheet = (): ScaleSettingsSheet => useContext(ScaleSettingsContext)
