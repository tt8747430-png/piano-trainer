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

const LARGEST = 0.6
const SMALLEST = 0.35
export const STRIP_PAD = 8

interface Ahead {
  readonly by: number
  readonly scale: number | null
}

function scaleUnder(here: Span, tall: number, view: Span): number | null {
  const scale = Math.min(LARGEST, (view.bottom - here.bottom - 2 * STRIP_PAD) / tall)
  return scale >= SMALLEST ? scale : null
}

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
  if (inSight(next, view) || !mostlyInSight(here, view)) return { by: 0, scale: null }
  const moved = (line: Span, by: number): Span => ({ top: line.top - by, bottom: line.bottom - by })
  const toTop = (line: Span) =>
    Math.max(-room.up, Math.min(room.down, line.top - view.top - TURN_ROOM))
  const both = toTop(next.top < here.top ? next : here)
  if (inSight(moved(here, both), view) && inSight(moved(next, both), view))
    return { by: both, scale: null }
  const alone = toTop(here)
  const by = Math.abs(alone) > HAIR && inSight(moved(here, alone), view) ? alone : 0
  return { by, scale: scaleUnder(moved(here, by), next.bottom - next.top, view) }
}

export interface PageTurner {
  readonly open: (line: HTMLElement) => boolean
  readonly prepare: (line: HTMLElement, next: HTMLElement) => void
  readonly clear: () => void
}

export interface PageFollowing {
  readonly follow: PageFollow
  readonly nextLine: boolean
}

export const PageFollowContext = createContext<PageFollowing>({ follow: 'turn', nextLine: true })

export const PageTurnContext = createContext<PageTurner | null>(null)

export const usePageTurn = () => useContext(PageTurnContext)
