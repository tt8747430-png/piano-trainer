import { createContext, use } from 'react'

export const SCREEN_BAR_VAR = '--screen-bar'

interface ScreenBarSize {
  readonly rows: number
  readonly box: number
}

export const NO_BAR_SIZE: ScreenBarSize = { rows: 0, box: 0 }

export interface ScreenBar {
  report(size: ScreenBarSize): void
}

export const NO_BAR: ScreenBar = { report: () => {} }
export const ScreenBarContext = createContext<ScreenBar>(NO_BAR)

export const useScreenBar = (): ScreenBar => use(ScreenBarContext)
