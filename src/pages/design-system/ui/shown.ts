import { createContext } from 'react'
import type { ComponentName } from '../model/pages'

export const ShownContext = createContext<{
  readonly name: ComponentName
  readonly bare: boolean
  readonly playing?: ComponentName
} | null>(null)
