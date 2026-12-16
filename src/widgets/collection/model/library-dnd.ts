import type { DragCancelEvent, DragEndEvent, DragStartEvent } from '@dnd-kit/core'
import { createContext, use, type ReactNode } from 'react'

export const CARRY = 'carry:'
export const INTO = 'into:'
export const ZONE = 'zone:'

export type CarryTarget = { readonly into: string } | { readonly zone: string }

export interface SortedList {
  readonly owns: (id: string) => boolean
  readonly onDragStart: (event: DragStartEvent) => void
  readonly onDragEnd: (event: DragEndEvent) => void
  readonly onDragCancel: (event: DragCancelEvent) => void
  readonly inHand: (id: string) => ReactNode
  readonly name: (id: string) => string
  readonly at: (id: string) => { place: number; count: number }
}

interface Dnd {
  readonly join: (key: string, list: () => SortedList) => () => void
  readonly carrying: ReadonlySet<string> | null
}

export const DndContextOf = createContext<Dnd | null>(null)

export function useLibraryDnd(): Dnd {
  const dnd = use(DndContextOf)
  if (!dnd) throw new Error('useLibraryDnd was called outside <LibraryDnd>')
  return dnd
}

export function useCarrying(): ReadonlySet<string> | null {
  return use(DndContextOf)?.carrying ?? null
}
