import { createContext } from 'react'
import type { ShortcutRegistry } from './registry'

export const ShortcutsContext = createContext<{
  readonly registry: ShortcutRegistry
  readonly mac: boolean
} | null>(null)
