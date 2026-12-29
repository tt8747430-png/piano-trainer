import { createContext, type ComponentType, type ReactNode } from 'react'

export interface PickerGroup {
  readonly id: string
  readonly title: string
  readonly children: ReactNode
}

export const GroupsHeaded = createContext<ComponentType<PickerGroup> | null>(null)
