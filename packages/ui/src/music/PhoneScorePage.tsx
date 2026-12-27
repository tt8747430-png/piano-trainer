import type { ReactNode } from 'react'
import { SLOT_HOOK } from '../lib/dom-hooks'

const DESK_PX = 8
const MARGIN_PX = 16
export const PHONE_PAGE_INSET = 2 * (DESK_PX + MARGIN_PX)
export const PHONE_PAGE_MOST = 3

export function PhoneScorePage({
  label,
  foot,
  children,
}: {
  label: string
  foot?: string | undefined
  children: ReactNode
}) {
  return (
    <div
      data-slot="phone-desk"
      className="min-h-full bg-muted pt-1 pb-4"
      style={{ paddingInline: DESK_PX }}
    >
      <article
        aria-label={label}
        {...SLOT_HOOK.on('sheet-page')}
        className="bg-card pt-6 pb-8 text-card-foreground shadow-(--elevation-page)"
        style={{ paddingInline: MARGIN_PX }}
      >
        {children}
        {foot ? (
          <p className="mt-6 text-center font-display text-xs text-muted-foreground">{foot}</p>
        ) : null}
      </article>
    </div>
  )
}
