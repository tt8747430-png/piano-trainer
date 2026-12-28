import { createContext, use, type ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'

interface SettingsPageRow {
  readonly id: string
  readonly label: string
  readonly icon: LucideIcon
  readonly value?: string | undefined
  readonly content: ReactNode
}

export interface SettingsExtras {
  readonly head?: ReactNode
  readonly pages: readonly SettingsPageRow[]
}

export const SettingsExtrasContext = createContext<SettingsExtras>({ pages: [] })

export const useSettingsExtras = (): SettingsExtras => use(SettingsExtrasContext)

export const SettingsPanelContext = createContext<string | null>(null)
