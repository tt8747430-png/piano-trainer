import { createContext } from 'react'
import type { Tick } from '@/shared/lib/music'
import type { StaffId } from '@/shared/lib/notation'

export interface SheetComment {
  readonly id: string
  readonly at: Tick
  readonly staff: StaffId
  readonly text: string
}

export interface SheetComments {
  readonly list: readonly SheetComment[]
  readonly chosen: string | null
  readonly onChoose: (id: string) => void
}

export const SheetCommentsShown = createContext<SheetComments | null>(null)
