import type { ReactNode } from 'react'

export function PropertyList({ label, children }: { label: string; children: ReactNode }) {
  return (
    <dl aria-label={label} className="flex flex-col border-y border-border py-2">
      {children}
    </dl>
  )
}

export function PropertyRow({ name, children }: { name: string; children: ReactNode }) {
  return (
    <div className="grid min-h-12 grid-cols-[minmax(6rem,28%)_minmax(0,1fr)] items-center gap-3 sm:grid-cols-[minmax(6rem,10rem)_minmax(0,1fr)]">
      <dt className="text-sm text-muted-foreground">{name}</dt>
      <dd className="flex min-w-0 justify-end">{children}</dd>
    </div>
  )
}
