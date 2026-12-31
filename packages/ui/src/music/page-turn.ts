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

export const PEEK_FROM = 0.55
export const PEEK_WIDTH = 0.45

export type PeekPlace = 'above' | 'start'

type Ahead =
  | { readonly kind: 'stay' }
  | { readonly kind: 'scroll'; readonly by: number }
  | { readonly kind: 'peek'; readonly by: number; readonly at: PeekPlace }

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
  const within = (by: number) => Math.max(-room.up, Math.min(room.down, by))
  const moved = (line: Span, by: number) =>
    inSight({ top: line.top - by, bottom: line.bottom - by }, view)
  const first = next.top < here.top ? next : here
  const both = within(first.top - view.top - TURN_ROOM)
  if (moved(here, both) && moved(next, both)) return { kind: 'scroll', by: both }
  const turned = within(next.top - view.top - TURN_ROOM)
  if (!moved(next, turned)) return { kind: 'stay' }
  const fitsAbove = next.bottom - turned + TURN_ROOM <= here.top
  return { kind: 'peek', by: turned, at: fitsAbove ? 'above' : 'start' }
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
