import {
  CircleAlert,
  Inbox,
  LoaderCircle,
  Pencil,
  RotateCw,
  SearchX,
  Unlink,
  WifiOff,
  type LucideIcon,
} from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from './lib/cn'
import { Button } from './primitives/button'

const LOOKS = {
  empty: { icon: Inbox, tile: 'bg-tint-yellow text-tint-yellow-text' },
  'no-match': { icon: SearchX, tile: 'bg-tint-violet text-tint-violet-text' },
  loading: { icon: LoaderCircle, tile: 'bg-tint-sky text-tint-sky-text' },
  offline: { icon: WifiOff, tile: 'bg-tint-orange text-tint-orange-text' },
  failed: { icon: CircleAlert, tile: 'bg-destructive-soft text-destructive-text' },
  missing: { icon: Unlink, tile: 'bg-tint-violet text-tint-violet-text' },
  locked: { icon: Pencil, tile: 'bg-tint-sky text-tint-sky-text' },
} as const

type Said =
  | { readonly kind?: 'empty' | 'no-match' | 'missing' | 'locked'; readonly title: string }
  | { readonly kind: 'loading' | 'offline' | 'failed'; readonly title?: string | undefined }

export type StatusKind = keyof typeof LOOKS

export function StatusMessage({
  kind = 'empty',
  icon,
  title,
  description,
  onRetry,
  action,
}: Said & {
  icon?: LucideIcon | undefined
  description?: string | undefined
  onRetry?: (() => void) | undefined
  action?: ReactNode
}) {
  const { t } = useTranslation('common')
  const Icon = icon ?? LOOKS[kind].icon
  const words =
    kind === 'loading' || kind === 'offline' || kind === 'failed' ? t(`status.${kind}`) : undefined
  const line =
    description ??
    (title === undefined && (kind === 'offline' || kind === 'failed')
      ? t(`status.${kind}Line`)
      : undefined)
  const retry = onRetry && kind !== 'loading'
  return (
    <div
      data-slot="status-message"
      data-kind={kind}
      className="flex flex-col items-center gap-2 px-4 py-14 text-center landscape-phone:grid landscape-phone:grid-cols-[auto_minmax(0,1fr)] landscape-phone:items-start landscape-phone:gap-x-4 landscape-phone:py-6 landscape-phone:text-start"
    >
      <span
        aria-hidden
        className={cn(
          'grid size-18 place-items-center rounded-card landscape-phone:row-span-3',
          LOOKS[kind].tile,
        )}
      >
        <Icon className={cn('size-7', kind === 'loading' && 'motion-safe:animate-spin')} />
      </span>
      <p
        role="status"
        className="mt-1 text-[1.125rem]/natural font-semibold text-balance wrap-break-word"
      >
        {title ?? words}
      </p>
      {line ? (
        <p className="max-w-85 text-subhead/[1.45] text-pretty text-muted-foreground">{line}</p>
      ) : null}
      {retry || action ? (
        <div className="mt-3 flex max-w-full flex-wrap justify-center gap-3 landscape-phone:justify-start">
          {retry ? (
            <Button size="lg" onClick={onRetry}>
              <RotateCw aria-hidden />
              {t('status.retry')}
            </Button>
          ) : null}
          {action}
        </div>
      ) : null}
    </div>
  )
}
