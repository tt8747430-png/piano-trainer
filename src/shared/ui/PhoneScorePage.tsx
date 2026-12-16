import type { ReactNode } from 'react'
import { SLOT_HOOK } from '@/shared/lib'

export const PHONE_PAGE_INSET = 48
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
    <div data-slot="phone-desk" className="min-h-full bg-muted px-2 pt-1 pb-4">
      <article
        aria-label={label}
        {...SLOT_HOOK.on('sheet-page')}
        className="bg-card px-4 pt-6 pb-8 text-card-foreground shadow-(--elevation-page)"
      >
        {children}
        {foot ? (
          <p className="mt-6 text-center font-display text-xs text-muted-foreground">{foot}</p>
        ) : null}
      </article>
    </div>
  )
}
