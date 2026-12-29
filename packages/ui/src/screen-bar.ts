import { createContext, use } from 'react'

export const SCREEN_BAR_VAR = '--screen-bar'

export interface ScreenBar {
  report(height: number): void
}

export const NO_BAR: ScreenBar = { report: () => {} }
export const ScreenBarContext = createContext<ScreenBar>(NO_BAR)

export const useScreenBar = (): ScreenBar => use(ScreenBarContext)
