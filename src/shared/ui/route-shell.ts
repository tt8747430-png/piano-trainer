import { createContext, useContext, type ReactNode } from 'react'

export interface RouteShell {
  readonly tools: ReactNode
  readonly showing: (on: boolean) => void
}

export const RouteShellContext = createContext<RouteShell | null>(null)

export const useRouteShell = () => useContext(RouteShellContext)
