import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from './lib/cn'

const TONES = {
  plain: 'bg-muted text-muted-foreground',
  green: 'bg-tint-green text-tint-green-text',
  yellow: 'bg-tint-yellow text-tint-yellow-text',
  sky: 'bg-tint-sky text-tint-sky-text',
  violet: 'bg-tint-violet text-tint-violet-text',
} as const

const SIZES = {
  small: 'h-6 gap-1 rounded-inner px-2 text-xs',
  medium: 'h-8 gap-1.5 rounded-control px-3 text-sm',
} as const

export function Badge({
  children,
  icon: Icon,
  tone = 'plain',
  size = 'small',
  label,
}: {
  children: ReactNode
  icon?: LucideIcon
  tone?: keyof typeof TONES
  size?: keyof typeof SIZES
  label?: string
}) {
  return (
    <span
      data-slot="badge"
      className={cn(
        'inline-flex shrink-0 items-center font-semibold whitespace-nowrap tabular-nums',
        SIZES[size],
        TONES[tone],
      )}
    >
      {Icon ? <Icon aria-hidden className="size-3.5" strokeWidth={2.5} /> : null}
      {label === undefined ? (
        children
      ) : (
        <>
          <span aria-hidden>{children}</span>
          <span className="sr-only">{label}</span>
        </>
      )}
    </span>
  )
}
