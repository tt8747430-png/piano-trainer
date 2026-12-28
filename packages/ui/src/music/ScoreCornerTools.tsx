import type { ReactNode } from 'react'
import { SLOT_HOOK } from '../lib/dom-hooks'

const GAP = 8

export function ScoreCornerTools({
  covered,
  children,
}: {
  covered?: { readonly right?: number; readonly bottom?: number } | undefined
  children: ReactNode
}) {
  return (
    <div
      {...SLOT_HOOK.on('sheet-pill')}
      style={{ right: (covered?.right ?? 0) + GAP, bottom: (covered?.bottom ?? 0) + GAP }}
      className="absolute z-under-dock flex items-center rounded-control bg-card text-foreground ring-1 ring-border print:hidden"
    >
      {children}
    </div>
  )
}
