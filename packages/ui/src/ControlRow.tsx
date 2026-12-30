import { useId, type ReactNode } from 'react'

export function ControlRow({
  label,
  whole = false,
  children,
}: {
  label: string
  whole?: boolean
  children: (id: string) => ReactNode
}) {
  const id = useId()
  return (
    <div
      data-whole={whole ? '' : undefined}
      className="flex min-h-12 items-center gap-x-4 gap-y-1 py-1 max-sm:flex-wrap data-whole:col-span-full sm:data-whole:items-start max-sm:data-whole:flex-col max-sm:data-whole:items-start max-sm:data-whole:gap-1 max-sm:data-whole:pt-3"
    >
      <label
        htmlFor={id}
        className="w-30 shrink-0 font-mono text-sm wrap-anywhere text-muted-foreground sm:in-data-whole:flex sm:in-data-whole:min-h-11 sm:in-data-whole:items-center max-sm:not-in-data-whole:me-auto max-sm:in-data-whole:w-auto sm:w-32"
      >
        {label}
      </label>
      {children(id)}
    </div>
  )
}
