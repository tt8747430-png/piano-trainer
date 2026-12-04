import { Minimize } from 'lucide-react'
import { useEffect, useRef, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { cn, setFocusMode, useFocusMode } from '@/shared/lib'
import { Button } from './primitives/button'
import { RoundButton } from './RoundButton'
import { NO_BAR_SIZE, useScreenBar } from './screen-bar'
import { usePageHeading } from './use-page-heading'

export interface EditAction {
  readonly editing: boolean
  readonly onEdit: () => void
  readonly onDone: () => void
  readonly disabled?: boolean
  readonly label?: string
  readonly publish?: ReactNode
}

export type ScreenHeaderProps = {
  title: string
  back?: ReactNode
  tools?: ReactNode
  settings?: ReactNode
  more?: ReactNode
  edit?: EditAction
  column?: boolean | 'until-laptop'
  titleOnPage?: boolean | 'phone'
  named?: boolean
  large?: boolean
}

export function ScreenHeader({
  title,
  back,
  tools,
  settings,
  more,
  edit,
  large = false,
  titleOnPage = false,
  named = false,
  column = false,
}: ScreenHeaderProps) {
  const { report } = useScreenBar()
  const bar = useRef<HTMLElement>(null)
  const pageHeading = usePageHeading<HTMLHeadingElement>(title)
  useEffect(() => {
    const element = bar.current
    if (!element) return
    const observer = new ResizeObserver(([entry]) =>
      report({
        rows: entry?.contentBoxSize[0]?.blockSize ?? 0,
        box: entry?.borderBoxSize[0]?.blockSize ?? 0,
      }),
    )
    observer.observe(element)
    return () => {
      observer.disconnect()
      report(NO_BAR_SIZE)
    }
  }, [report])
  const header = (
    <header
      ref={bar}
      data-slot="screen-bar"
      className={cn(
        'pointer-events-none sticky top-0 z-30 -mx-gutter -mt-safe px-gutter pt-safe *:pointer-events-auto lg:bg-background print:static print:mx-0 print:px-0',
        large && !back ? '' : column === true ? 'lg:pt-0' : 'lg:pr-7 lg:pl-11 lg:pt-0',
      )}
    >
      {large ? (
        <div
          className={cn(
            'flex min-h-15 items-center py-1 lg:min-h-14',
            back ? 'gap-3' : 'gap-1.5 sm:gap-2',
            column && 'page-column',
            column === 'until-laptop' && 'lg:mx-0 lg:max-w-none',
          )}
        >
          <ExitFocus />
          {back ? <div className="-ms-1 shrink-0 print:hidden">{back}</div> : null}
          <div className="flex min-w-0 flex-1 items-center gap-0.5">
            <h1
              {...pageHeading}
              className={cn(
                'bar-title min-w-0 font-sans outline-none',
                large
                  ? 'line-clamp-2 text-3xl lg:text-place leading-[1.15] font-bold tracking-title text-balance wrap-break-word hyphens-auto'
                  : 'truncate text-lg font-semibold',
                large && named && 'max-sm:text-long-title',
                titleOnPage === true && 'sr-only',
                titleOnPage === 'phone' && 'max-lg:sr-only',
              )}
            >
              {title}
            </h1>
          </div>
          {tools || settings || more || edit ? (
            <div className="ms-auto -me-1 flex shrink-0 items-center gap-2 lg:me-0 print:hidden">
              {edit?.editing ? null : tools}
              {edit?.editing ? null : settings}
              {edit?.editing ? null : more}
              {edit ? <EditWord action={edit} /> : null}
            </div>
          ) : null}
        </div>
      ) : (
        <div
          className={cn(
            'flex min-h-15 items-center lg:min-h-14',
            column && 'page-column',
            column === 'until-laptop' && 'lg:mx-0 lg:max-w-none',
          )}
        >
          <ExitFocus />
          {back ? <div className="-ms-1 flex shrink-0 print:hidden">{back}</div> : null}
          <div
            className={cn(
              'flex min-w-0 flex-1 items-center gap-0.5',
              back ? 'ms-2 lg:ms-3' : 'ms-1 lg:ms-0',
            )}
          >
            <h1
              {...pageHeading}
              className={cn(
                'bar-title min-w-0 font-sans outline-none lg:text-place lg:leading-[1.15] lg:font-bold lg:tracking-title',
                large
                  ? 'line-clamp-2 text-3xl lg:text-place leading-[1.15] font-bold tracking-title text-balance wrap-break-word hyphens-auto'
                  : 'truncate text-lg font-semibold',
                large && named && 'max-sm:text-long-title',
                titleOnPage === true && 'sr-only',
                titleOnPage === 'phone' && 'max-lg:sr-only',
              )}
            >
              {title}
            </h1>
          </div>
          <div className="ms-2 -me-1 flex shrink-0 items-center gap-2 lg:me-0 print:hidden">
            {edit?.editing ? null : tools}
            {edit?.editing ? null : settings}
            {edit?.editing ? null : more}
            {edit ? <EditWord action={edit} /> : null}
          </div>
        </div>
      )}
    </header>
  )
  return header
}

export function ExitFocus({ className }: { className?: string }) {
  const { t } = useTranslation('common')
  const on = useFocusMode()
  if (!on) return null
  return (
    <div className={cn('-ms-1 me-3 hidden shrink-0 lg:flex print:hidden', className)}>
      <RoundButton label={t('nav.exitFocus')} icon={Minimize} onClick={() => setFocusMode(false)} />
    </div>
  )
}

function EditWord({ action }: { action: EditAction }) {
  const { t } = useTranslation('common')
  if (!action.editing)
    return (
      <Button variant="bar" className="shrink-0 px-4" onClick={action.onEdit}>
        {action.label ?? t('editMode.edit')}
      </Button>
    )
  return (
    <>
      {action.publish}
      <Button
        variant="bar"
        disabled={action.disabled}
        className="shrink-0 px-4"
        onClick={action.onDone}
      >
        {t('editMode.done')}
      </Button>
    </>
  )
}
