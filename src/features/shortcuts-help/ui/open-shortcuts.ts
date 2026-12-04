import { createContext, use } from 'react'

export const OpenShortcutsContext = createContext<() => void>(() => {})

export const useOpenShortcuts = (): (() => void) => use(OpenShortcutsContext)
