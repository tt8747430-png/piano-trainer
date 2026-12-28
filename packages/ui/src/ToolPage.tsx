import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from './lib/cn'
import { useEmbeddedPage } from './lib/embedded-page'
import { FloatingActions } from './FloatingActions'
import { BackButton } from './BackButton'
import { FloatingPieces, FloatingPlayPiece } from './FloatingPieces'
import { ScreenHeader } from './ScreenHeader'

export interface ToolPlay {
  readonly label: string
  readonly playing: boolean
  readonly icon?: LucideIcon
  readonly stopLabel?: string
  readonly disabled?: boolean
  onToggle(): void
}

const COLUMNS = {
  720: 'lg:max-w-180',
  760: 'lg:max-w-190 lg:pt-4',
  880: 'lg:max-w-220',
} as const
const SECTION_GAPS: Partial<Record<Column, string>> = { 760: 'lg:gap-5' }
type Column = keyof typeof COLUMNS

export function ToolPage({
  title,
  settings,
  column,
  actions,
  controls,
  side,
  play,
  dial,
  bar,
  after,
  keys,
  start = false,
  children,
}: {
  title: string
  settings?: ReactNode
  column?: Column
  actions?: ReactNode
  controls?: ReactNode
  side?: ReactNode
  play?: ToolPlay
  dial?: ReactNode
  bar?: ReactNode
  after?: ReactNode
  keys?: ReactNode
  start?: boolean
  children: ReactNode
}) {
  const embedded = useEmbeddedPage()
  return (
    <div className={cn('flex flex-col', !embedded && 'min-h-screen-free')}>
      <ScreenHeader
        title={title}
        back={<BackButton />}
        settings={
          settings || actions ? (
            <>
              {settings}
              {actions}
            </>
          ) : undefined
        }
      />
      {keys}
      {side || start ? (
        <div
          className={cn(
            column
              ? cn(
                  'mx-auto flex w-full flex-1 flex-col pt-2 lg:gap-6',
                  play ? 'pb-8' : '-mb-4.5 lg:mb-0 lg:pb-8',
                  start ? 'gap-4' : 'gap-5',
                  COLUMNS[column],
                )
              : 'mx-auto grid w-full max-w-6xl flex-1 grid-cols-[minmax(0,1fr)] content-start items-start gap-4 pb-8 lg:mx-0 lg:max-w-none lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:gap-10',
            keys !== undefined && 'pt-4',
          )}
        >
          <section
            aria-label={title}
            className={
              start
                ? 'flex min-w-0 flex-col gap-4 lg:gap-5'
                : column
                  ? cn(
                      'flex min-w-0 flex-col items-center gap-4 text-center max-lg:has-data-fill:flex-1',
                      SECTION_GAPS[column],
                    )
                  : 'flex min-h-56 flex-col items-center justify-center gap-4 text-center lg:sticky lg:top-24'
            }
          >
            {children}
          </section>
          <div className="flex w-full flex-col gap-6">{side}</div>
        </div>
      ) : (
        <div className="mx-auto -mb-1.5 flex w-full max-w-3xl flex-1 flex-col gap-6 pt-6 lg:mb-1 lg:pt-2">
          <section
            aria-label={title}
            className="flex min-h-56 flex-1 flex-col items-center justify-center gap-4 text-center"
          >
            {children}
          </section>
          {controls ? <div className="flex w-full flex-col gap-6">{controls}</div> : null}
        </div>
      )}
      {play || dial ? (
        <FloatingActions>
          {dial}
          {play ? (
            <FloatingPieces label={title} compact>
              {bar}
              <FloatingPlayPiece
                label={play.label}
                stopLabel={play.stopLabel}
                icon={play.icon}
                playing={play.playing}
                disabled={play.disabled === true && !play.playing}
                onClick={play.onToggle}
              />
              {after}
            </FloatingPieces>
          ) : null}
        </FloatingActions>
      ) : null}
    </div>
  )
}
