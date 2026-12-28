import { Check, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from './lib/cn'

const TONES = {
  plain: 'bg-muted text-muted-foreground',
  learned: 'bg-tint-green text-tint-green-text',
  next: 'bg-tint-sky text-tint-sky-text',
} as const

const WORDS = { learned: 'learned.done', next: 'upNext' } as const

export function Badge({
  children,
  icon,
  tone = 'plain',
  label,
}: {
  children?: ReactNode
  icon?: LucideIcon
  tone?: keyof typeof TONES
  label?: string
}) {
  const { t } = useTranslation('common')
  const Icon = icon ?? (tone === 'learned' ? Check : undefined)
  const shown = children ?? (tone === 'plain' ? undefined : t(WORDS[tone]))
  return (
    <span
      data-slot="badge"
      className={cn(
        'inline-flex h-6 shrink-0 items-center gap-1 rounded-inner px-2 text-xs font-semibold whitespace-nowrap tabular-nums',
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
