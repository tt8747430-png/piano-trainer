import { createContext, use, type ReactElement, type ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'

export interface SettingsRow {
  readonly id: string
  readonly label: string
  readonly icon: LucideIcon
  readonly value?: string | undefined
}

export interface SettingsPageRow extends SettingsRow {
  readonly content: ReactNode
}

interface SettingsLinkRow extends SettingsRow {
  readonly render: ReactElement
}

export interface SettingsAct {
  readonly key: string
  readonly label: string
  readonly icon: LucideIcon
  readonly group: 'play' | 'song' | 'share'
  readonly disabled?: boolean | undefined
  readonly reason?: string | undefined
  onSelect(): void
}

export interface SettingsExtras {
  readonly head?: ReactNode
  readonly pages: readonly SettingsPageRow[]
  readonly links?: readonly SettingsLinkRow[]
  readonly acts: readonly SettingsAct[]
}

export const SettingsExtrasContext = createContext<SettingsExtras>({ pages: [], acts: [] })

export const useSettingsExtras = (): SettingsExtras => use(SettingsExtrasContext)

export interface SettingsPanel {
  readonly title: string
  readonly onFold?: (() => void) | undefined
  readonly acts?: ReactNode
}

export const SettingsPanelContext = createContext<SettingsPanel | null>(null)
