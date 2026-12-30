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
import { useEffect, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from './lib/cn'
import { handOnFocus, OPENED, screenTitle } from './hand-on-focus'
import { useEmbeddedPage } from './lib/embedded-page'
import { useRouteShell } from './route-shell'
import { ScreenHeader } from './ScreenHeader'
import { usePageHeading } from './use-page-heading'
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
  | { readonly kind?: keyof typeof LOOKS; readonly title: string }
  | { readonly kind: 'loading' | 'offline' | 'failed'; readonly title?: undefined }

type BlockProps = Said & {
  look?: undefined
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

const SCREENS = {
  missing: { title: 'notFound.title', line: 'notFound.line' },
  failed: { title: 'errors.title', line: 'errors.failed' },
  offline: { title: 'errors.offlineTitle', line: 'errors.offline' },
} as const

interface ScreenProps {
  readonly look: 'screen'
  readonly kind: keyof typeof SCREENS
  readonly action: ReactNode
}

function leavesFocusToTitle(acts: HTMLElement | null) {
  if (acts === null) return
  return () => {
    if (acts.contains(document.activeElement) && acts.closest(OPENED) === null)
      handOnFocus(screenTitle)
  }
}

export function StatusMessage(props: BlockProps | LineProps | ScreenProps) {
  if (props.look === 'line') return <StatusLine {...props} />
  if (props.look === 'screen') return <StatusScreen {...props} />
  return <StatusBlock {...props} />
}

function StatusScreen({ kind, action }: ScreenProps) {
  const { t } = useTranslation('common')
  const name = t(SCREENS[kind].title)
  const shell = useRouteShell()
  const embedded = useEmbeddedPage()
  const heading = usePageHeading<HTMLHeadingElement>(name)
  useEffect(() => {
    if (!shell) return
    shell.showing(true)
    return () => shell.showing(false)
  }, [shell])
  return (
    <>
      {shell ? (
        <ScreenHeader title={name} titleStyle="on-page" tools={shell.tools} />
      ) : (
        <h1 {...heading} className="sr-only">
          {name}
        </h1>
      )}
      <div
        className={cn(
          'flex flex-1 flex-col items-center justify-center',
          shell
            ? '-mb-6 min-h-[calc(100dvh-env(safe-area-inset-top)-9.5rem)] lg:-mb-12 lg:min-h-[calc(100dvh-3.5rem)]'
            : !embedded && 'min-h-[calc(100dvh-10rem)]',
        )}
      >
        <StatusBlock kind={kind} title={name} description={t(SCREENS[kind].line)} action={action} />
      </div>
    </>
  )
}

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

function StatusBlock({ kind = 'empty', icon, title, description, onRetry, action }: BlockProps) {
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
        <p className="max-w-85 text-sm/[1.45] text-balance text-muted-foreground landscape-phone:text-pretty">
          {line}
        </p>
      ) : null}
      {retry || action ? (
        <div
          ref={leavesFocusToTitle}
          className="mt-3 flex max-w-full flex-wrap justify-center gap-3 landscape-phone:justify-start"
        >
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
