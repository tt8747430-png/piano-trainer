import type { ReactNode } from 'react'

export const POP =
  'h-11 justify-between rounded-control border-0 bg-card px-3 font-normal shadow-[0_0_0_1px_var(--color-border)] [&_span]:font-normal'

export function SheetCard({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-col overflow-hidden rounded-card bg-card shadow-[0_0_0_1px_var(--color-border)]">
      {children}
    </div>
  )
}

export function SheetSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section aria-label={title} className="flex flex-col gap-2">
      <h3 className="font-sans text-subhead/[normal] font-semibold">{title}</h3>
      {children}
    </section>
  )
}

export function SheetRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex min-h-14 items-center gap-2 py-1.5 pr-3 pl-4 not-last:shadow-[inset_0_-1px_0_var(--color-muted)]">
      <span className="min-w-0 flex-1 text-base">{label}</span>
      {children}
    </div>
  )
}

export function SheetAct({
  icon,
  onClick,
  children,
}: {
  icon: ReactNode
  onClick(): void
  children: ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex h-11 min-w-0 flex-auto items-center justify-center gap-2 rounded-control bg-muted px-3 text-subhead font-semibold whitespace-nowrap transition-colors duration-quick hover:duration-0 ease-out hover:brightness-95"
    >
      {icon}
      <span className="truncate">{children}</span>
    </button>
  )
}
