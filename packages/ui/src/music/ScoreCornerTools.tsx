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
      className="absolute z-10 flex items-center rounded-control bg-card/95 text-card-foreground shadow-md ring-1 ring-hairline print:hidden"
    >
      {children}
    </div>
  )
}
