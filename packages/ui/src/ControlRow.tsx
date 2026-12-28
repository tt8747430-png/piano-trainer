import { useId, type ReactNode } from 'react'

export function ControlRow({
  label,
  code = false,
  whole = false,
  children,
}: {
  label: string
  code?: boolean
  whole?: boolean
  children: (id: string) => ReactNode
}) {
  const id = useId()
  return (
    <div
      data-whole={whole ? '' : undefined}
      className="flex min-h-12 items-center gap-x-4 gap-y-1 py-1 max-sm:flex-wrap data-whole:col-span-full max-sm:data-whole:flex-col max-sm:data-whole:items-start max-sm:data-whole:gap-1"
    >
      <label
        htmlFor={id}
        className={`w-30 sm:w-32 max-sm:in-data-whole:w-auto shrink-0 wrap-anywhere text-sm text-muted-foreground ${code ? 'font-mono' : ''}`}
      >
        {label}
      </label>
      {children(id)}
    </div>
  )
}
