import { createContext, useContext } from 'react'
import type { PageFollow } from '../lib/sheet-views'

interface Span {
  readonly top: number
  readonly bottom: number
}

export const TURN_ROOM = 12

const HAIR = 2

const inSight = (line: Span, view: Span) =>
  line.top >= view.top - HAIR && line.bottom <= view.bottom + HAIR

const mostlyInSight = (line: Span, view: Span) =>
  Math.min(line.bottom, view.bottom) - Math.max(line.top, view.top) > (line.bottom - line.top) / 2

export type PreviewEdge = 'top' | 'bottom'

export const HALF_FROM = 0.55
export const HALF_WIDTH = 0.45

type Ahead =
  | { readonly kind: 'stay' }
  | { readonly kind: 'scroll'; readonly by: number }
  | { readonly kind: 'preview'; readonly by: number; readonly at: PreviewEdge }
  | { readonly kind: 'half'; readonly by: number }

export function aheadOf({
  here,
  next,
  view,
  room,
}: {
  readonly here: Span
  readonly next: Span
  readonly view: Span
  readonly room: { readonly up: number; readonly down: number }
}): Ahead {
  if (inSight(next, view) || !mostlyInSight(here, view)) return { kind: 'stay' }
  const wanted = next.top - view.top - TURN_ROOM
  const by = Math.max(-room.up, Math.min(room.down, wanted))
  const half: Ahead = inSight({ top: next.top - by, bottom: next.bottom - by }, view)
    ? { kind: 'half', by }
    : { kind: 'stay' }
  if (Math.abs(by - wanted) > HAIR)
    return inSight({ top: here.top - by, bottom: here.bottom - by }, view)
      ? { kind: 'scroll', by }
      : half
  const covered = next.bottom - next.top + TURN_ROOM
  if (here.top >= view.top + covered) return { kind: 'preview', by, at: 'top' }
  if (here.bottom <= view.bottom - covered) return { kind: 'preview', by, at: 'bottom' }
  return half
}

export interface PageTurner {
  readonly open: (line: HTMLElement) => boolean
  readonly prepare: (line: HTMLElement, next: HTMLElement) => void
  readonly pass: (share: number) => void
  readonly clear: () => void
}

export const PageFollowContext = createContext<PageFollow>('turn')

export const PageTurnContext = createContext<PageTurner | null>(null)

export const usePageTurn = () => useContext(PageTurnContext)
