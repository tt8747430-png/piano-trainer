import { Check, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from './lib/cn'

const TONES = {
  plain: 'bg-muted text-muted-foreground',
  learned: 'bg-tint-green text-tint-green-text',
  next: 'bg-tint-sky text-tint-sky-text',
  green: 'bg-tint-green text-tint-green-text',
  yellow: 'bg-tint-yellow text-tint-yellow-text',
  sky: 'bg-tint-sky text-tint-sky-text',
  violet: 'bg-tint-violet text-tint-violet-text',
} as const

const SIZES = {
  small: 'h-6 gap-1 rounded-inner px-2 text-xs',
  medium: 'h-8 gap-1.5 rounded-control px-3 text-sm',
} as const

const WORDS = { learned: 'learned.done', next: 'upNext' } as const

export function Badge({
  children,
  icon,
  tone = 'plain',
  size = 'small',
  label,
}: {
  children?: ReactNode
  icon?: LucideIcon
  tone?: keyof typeof TONES
  size?: keyof typeof SIZES
  label?: string
}) {
  const { t } = useTranslation('common')
  const Icon = icon ?? (tone === 'learned' ? Check : undefined)
  const shown = children ?? (tone === 'learned' || tone === 'next' ? t(WORDS[tone]) : undefined)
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
        shown
      ) : (
        <>
          <span aria-hidden>{shown}</span>
          <span className="sr-only">{label}</span>
        </>
      )}
    </span>
  )
}
