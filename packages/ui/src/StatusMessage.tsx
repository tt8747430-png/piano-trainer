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
import { Button } from './Button'
import { PAINT } from './paint'

const LOOKS = {
  empty: { icon: Inbox, key: PAINT.yellow.full },
  'no-match': { icon: SearchX, key: PAINT.lilac.full },
  loading: { icon: LoaderCircle, key: PAINT.sky.full },
  offline: { icon: WifiOff, key: PAINT.sand.full },
  failed: { icon: CircleAlert, key: 'bg-destructive text-destructive-foreground' },
  missing: { icon: Unlink, key: PAINT.lilac.full },
  locked: { icon: Pencil, key: PAINT.sky.full },
} as const

const WHITE_KEY = 'h-full flex-1 rounded-b-inner bg-key-white'
const BLACK_KEY = 'absolute top-0 h-[54%] w-[19%] -translate-x-1/2 rounded-b-inner bg-ink'

function StatusKeys({ look, children }: { look: string; children: ReactNode }) {
  return (
    <span
      aria-hidden
      className="block w-36 overflow-hidden rounded-control border border-ink bg-ink landscape-phone:row-span-3"
    >
      <span className="key-felt block" />
      <span className="relative flex h-24 gap-px">
        <span className={WHITE_KEY} />
        <span
          className={cn(
            WHITE_KEY,
            'grid translate-y-0.5 place-items-end justify-center pb-3 text-ink',
            look,
          )}
        >
          {children}
        </span>
        <span className={WHITE_KEY} />
        <span className={cn(BLACK_KEY, 'left-1/3')} />
        <span className={cn(BLACK_KEY, 'left-2/3')} />
      </span>
    </span>
  )
}

type Said =
  | { readonly kind?: 'empty' | 'no-match' | 'missing' | 'locked'; readonly title: string }
  | { readonly kind: 'loading' | 'offline' | 'failed'; readonly title?: string | undefined }

type PageProps = Said & {
  look?: 'page'
  icon?: LucideIcon | undefined
  description?: string | undefined
  onRetry?: (() => void) | undefined
  action?: ReactNode
}

interface LineProps {
  readonly look: 'line'
  readonly title: ReactNode
  readonly id?: string | undefined
  readonly className?: string | undefined
}

export const StatusMessage = (props: PageProps | LineProps) =>
  props.look === 'line' ? <StatusLine {...props} /> : <StatusPage {...props} />

function StatusLine({ title, id, className }: LineProps) {
  return (
    <p
      id={id}
      role="alert"
      className={cn('flex gap-2 text-sm text-pretty text-destructive empty:hidden', className)}
    >
      {title ? (
        <>
          <CircleAlert aria-hidden className="mt-1 size-4 shrink-0" />
          <span className="min-w-0">{title}</span>
        </>
      ) : null}
    </p>
  )
}

function StatusPage({ kind = 'empty', icon, title, description, onRetry, action }: PageProps) {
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
      className="flex flex-col items-center gap-2 px-4 py-12 text-center landscape-phone:grid landscape-phone:grid-cols-[auto_minmax(0,1fr)] landscape-phone:items-start landscape-phone:gap-x-4 landscape-phone:py-6 landscape-phone:text-start"
    >
      <StatusKeys look={LOOKS[kind].key}>
        <Icon className={cn('size-6', kind === 'loading' && 'motion-safe:animate-spin')} />
      </StatusKeys>
      <p role="status" className="mt-3 text-lg font-semibold text-balance wrap-break-word">
        {title ?? words}
      </p>
      {line ? (
        <p className="max-w-85 text-sm/[1.45] text-pretty text-muted-foreground">{line}</p>
      ) : null}
      {retry || action ? (
        <div className="mt-3 flex max-w-full flex-wrap justify-center gap-3 landscape-phone:justify-start">
          {retry ? (
            <Button size="large" icon={RotateCw} onClick={onRetry}>
              {t('status.retry')}
            </Button>
          ) : null}
          {action}
        </div>
      ) : null}
    </div>
  )
}
