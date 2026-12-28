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
      className="flex min-h-12 items-center gap-x-4 py-1 data-whole:col-span-full max-sm:data-whole:flex-col max-sm:data-whole:items-start max-sm:data-whole:gap-1"
    >
      <label
        htmlFor={id}
        className={`w-24 shrink-0 wrap-anywhere text-footnote text-muted-foreground ${code ? 'font-mono' : ''}`}
      >
        {label}
      </label>
      {children(id)}
    </div>
  )
}
