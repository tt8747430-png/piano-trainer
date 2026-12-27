import { Minimize, Pencil } from 'lucide-react'
import { useContext, useEffect, useRef, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from './lib/cn'
import { SLOT_HOOK } from './lib/dom-hooks'
import { setFocusMode, useFocusMode } from './lib/use-focus-mode'
import { useScrolled } from './lib/use-scrolled'
import { FloatingContext } from './floating-context'
import { Button } from './primitives/button'
import { RoundButton } from './RoundButton'
import { NO_BAR_SIZE, useScreenBar } from './screen-bar'
import { useFocusKept } from './use-focus-kept'
import { usePageHeading } from './use-page-heading'

export interface EditAction {
  readonly editing: boolean
  readonly onEdit: () => void
  readonly onDone: () => void
  readonly disabled?: boolean
  readonly label?: string
  readonly publish?: ReactNode
}

export interface ScreenHeaderProps {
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
  const { placeBar } = useContext(FloatingContext)
  const scrolled = useScrolled()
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
  const acts = tools || settings || more || edit
  return (
    <header
      ref={bar}
      {...SLOT_HOOK.on('screen-bar')}
      className={cn(
        'sticky top-0 z-bar -mx-gutter landscape-phone:-mr-[calc(var(--gutter)+var(--floating-right))] -mt-safe border-b border-transparent bg-background px-gutter pt-safe transition-[background-color,border-color] duration-quick ease-out print:static print:mx-0 print:px-0 lg:border-b-0',
        scrolled &&
          'max-lg:border-hairline max-lg:bg-background/85 max-lg:backdrop-blur-xl max-lg:backdrop-saturate-150',
        large && !back ? '' : column === true ? 'lg:pt-0' : 'lg:pl-11 lg:pt-0',
      )}
    >
      <div
        className={cn(
          'group/head @container/head flex min-h-15 items-center lg:min-h-14 large-text:has-[[data-slot=head-actions]>:nth-child(2)]:flex-wrap',
          large && (back ? 'gap-2 py-1 lg:gap-3' : 'gap-1.5 py-1 sm:gap-2'),
          column && 'page-column',
          column === 'until-laptop' && 'lg:mx-0 lg:max-w-none',
        )}
      >
        <ExitFocus />
        {back ? <div className="-ms-1 flex shrink-0 print:hidden">{back}</div> : null}
        <div
          className={cn(
            'flex min-w-0 flex-1 items-center gap-0.5',
            !large && (back ? 'ms-2 lg:ms-3' : 'ms-1 lg:ms-0'),
            back &&
              'large-text:group-has-[[data-slot=head-actions]>:nth-child(2)]/head:order-last large-text:group-has-[[data-slot=head-actions]>:nth-child(2)]/head:basis-full',
          )}
        >
          <h1
            {...pageHeading}
            className={cn(
              'min-w-0 origin-left font-sans outline-none transition-[scale] duration-quick ease-out',
              scrolled && large && !back && 'max-lg:scale-65',
              large
                ? 'line-clamp-2 large-text:line-clamp-3 text-3xl small-phone:text-2xl narrow-phone:text-xl large-text:text-[7.5vw] lg:text-place leading-[1.15] font-bold tracking-title text-balance wrap-break-word hyphens-long-words'
                : 'line-clamp-2 text-balance lg:block lg:truncate text-lg leading-tight font-semibold wrap-break-word large-text:text-[5.5vw] narrow-phone:hyphens-auto lg:text-place lg:leading-[1.15] lg:font-bold lg:tracking-title',
              large && named && 'max-sm:text-long-title',
              large && back && !named && 'max-lg:text-lg small-phone:text-lg narrow-phone:text-lg',
              large && back && 'large-text:text-[4.7vw]',
              titleOnPage !== true &&
                'group-has-[[data-slot=bar-actions]>*]/head:lg:@max-4xl/head:line-clamp-2 group-has-[[data-slot=bar-actions]>*]/head:lg:@max-4xl/head:text-xl group-has-[[data-slot=bar-actions]>*]/head:lg:@max-2xl/head:text-subhead group-has-[[data-slot=bar-actions]>*]/head:lg:@max-4xl/head:leading-tight group-has-[[data-slot=bar-actions]>*]/head:lg:@max-4xl/head:whitespace-normal',
              titleOnPage === true && 'sr-only',
              titleOnPage === 'phone' && 'max-lg:sr-only',
            )}
          >
            {title}
          </h1>
        </div>
        <div
          ref={placeBar}
          data-slot="bar-actions"
          className="peer/bar ms-auto hidden shrink-0 items-center gap-2 lg:flex lg:empty:hidden print:hidden"
        />
        {acts ? (
          <div
            data-slot="head-actions"
            className={cn(
              '-me-1 flex shrink-0 items-center gap-2 lg:me-0 print:hidden',
              large ? 'ms-auto lg:not-peer-empty/bar:ms-2' : 'ms-2 large-text:ms-auto',
            )}
          >
            {edit?.editing ? null : tools}
            {edit?.editing ? null : settings}
            {edit ? <EditWord action={edit} /> : null}
            {edit?.editing ? null : more}
          </div>
        ) : null}
      </div>
    </header>
  )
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
  useFocusKept(action.editing)
  if (!action.editing)
    return (
      <Button
        variant="bar"
        className="shrink-0 px-4 narrow-phone:size-11 narrow-phone:px-0"
        onClick={action.onEdit}
      >
        <Pencil aria-hidden className="hidden size-5 narrow-phone:block" />
        <span className="narrow-phone:sr-only">{action.label ?? t('editMode.edit')}</span>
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
