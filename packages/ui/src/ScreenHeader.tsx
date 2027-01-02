import { useWayBack, type WayBack } from './use-way-back'
import { Minimize, Pencil } from 'lucide-react'
import { use, useLayoutEffect, useRef, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from './lib/cn'
import { unbroken } from './lib/unbroken'
import { SLOT_HOOK } from './lib/dom-hooks'
import { setFocusMode, useFocusMode } from './lib/use-focus-mode'
import { useScrolled } from './lib/use-scrolled'
import { PageToolbarContext } from './page-toolbar-context'
import { InfoTip } from './InfoTip'
import { Button } from './Button'
import { useScreenBar } from './screen-bar'
import { useFocusKept } from './use-focus-kept'
import { useFoldedTitle } from './use-folded-title'
import { usePageHeading } from './use-page-heading'

interface EntersEditing {
  readonly editing: false
  readonly onEdit: () => void
  readonly label?: string
}

interface LeavesEditing {
  readonly onDone: () => void
  readonly disabled?: boolean
  readonly publish?: ReactNode
}

export interface EditingAction extends LeavesEditing {
  readonly editing: true
}

export interface EditsInPlace extends LeavesEditing {
  readonly editing: boolean
  readonly onEdit: () => void
  readonly label?: string
}

type EditAction = EntersEditing | EditingAction | EditsInPlace

export interface ScreenHeaderProps {
  title: string
  info?: ReactNode
  back?: WayBack | undefined
  tools?: ReactNode
  settings?: ReactNode
  more?: ReactNode
  edit?: EditAction
  count?: string | undefined
  search?: ReactNode
  titleStyle?: 'bar' | 'large' | 'on-page' | 'on-page-phone'
  column?: 'until-laptop' | 'at-every-size' | 'of-page' | undefined
}

const HIDDEN_WITHOUT_ROOM =
  'group-has-[[data-slot=bar-actions]>*]/head:lg:@max-[9rem]/title:sr-only'

const SHORT_SIZE = [
  'lg:@max-[13rem]/title:text-2xl lg:@max-[11rem]/title:text-xl',
  HIDDEN_WITHOUT_ROOM,
]

const MIDDLE_SIZE = [
  'lg:@max-[22rem]/title:text-2xl lg:@max-[16rem]/title:line-clamp-2 lg:@max-[16rem]/title:text-xl lg:@max-[16rem]/title:leading-tight lg:@max-[16rem]/title:whitespace-normal lg:@max-[12rem]/title:text-lg',
  HIDDEN_WITHOUT_ROOM,
]

const LONG_SIZE = [
  'lg:@max-[40rem]/title:line-clamp-2 lg:@max-[40rem]/title:text-xl lg:@max-[40rem]/title:leading-tight lg:@max-[40rem]/title:whitespace-normal lg:@max-[16rem]/title:text-lg',
  HIDDEN_WITHOUT_ROOM,
]

const sizeForRoom = ({ length }: string) =>
  length <= 12 ? SHORT_SIZE : length <= 20 ? MIDDLE_SIZE : LONG_SIZE

const SIZE_BESIDE_SEARCH =
  'group-has-[[data-slot=bar-actions]>*]/head:lg:@max-4xl/head:line-clamp-2 group-has-[[data-slot=bar-actions]>*]/head:lg:@max-4xl/head:text-xl group-has-[[data-slot=bar-actions]>*]/head:lg:@max-2xl/head:text-lg group-has-[[data-slot=bar-actions]>*]/head:lg:@max-4xl/head:leading-tight group-has-[[data-slot=bar-actions]>*]/head:lg:@max-4xl/head:whitespace-normal group-has-[[data-slot=bar-actions]>*]/head:lg:@max-xl/head:sr-only'

export function ScreenHeader({
  title,
  info,
  back,
  tools,
  settings,
  more,
  edit,
  count,
  search,
  titleStyle = 'bar',
  column,
}: ScreenHeaderProps) {
  const wayBack = useWayBack(back)
  const large = titleStyle === 'large'
  const { report } = useScreenBar()
  const { placeHeader } = use(PageToolbarContext)
  const scrolled = useScrolled()
  const folded = useFoldedTitle()
  const bar = useRef<HTMLElement>(null)
  const pageHeading = usePageHeading<HTMLHeadingElement>(title)
  useLayoutEffect(() => {
    const element = bar.current
    if (!element) return
    report(element.getBoundingClientRect().height)
    const observer = new ResizeObserver(([entry]) =>
      report(entry?.borderBoxSize[0]?.blockSize ?? 0),
    )
    observer.observe(element)
    return () => {
      observer.disconnect()
      report(0)
    }
  }, [report])
  const acts = tools || settings || more || edit
  return (
    <header
      ref={bar}
      {...SLOT_HOOK.on('screen-bar')}
      className={cn(
        'sticky top-0 z-bar -mx-gutter landscape-phone:-mr-[calc(var(--gutter)+var(--page-toolbar-right))] -mt-safe border-b border-transparent bg-background px-gutter pt-safe transition-[background-color,border-color] duration-quick ease-out print:static print:mx-0 print:px-0 lg:border-b-0',
        scrolled && 'max-lg:border-border',
        back && column !== 'at-every-size' && 'lg:pl-11',
        column === 'of-page' &&
          'lg:mx-0 lg:px-0 lg:shadow-[-1px_0_var(--color-background),1px_0_var(--color-background)]',
        (column === 'until-laptop' || column === 'at-every-size') &&
          'landscape-phone:pr-[calc(var(--gutter)+var(--page-toolbar-right))]',
      )}
    >
      <div
        className={cn(
          'group/head @container/head flex min-h-15 items-center lg:min-h-14 large-text:has-[[data-slot=head-actions]]:flex-wrap',
          large && (back ? 'gap-2 py-1 lg:gap-3' : 'gap-2 py-1 sm:gap-2'),
          column === 'until-laptop' && 'page-column lg:mx-0 lg:max-w-none',
          column === 'at-every-size' && 'page-column',
        )}
      >
        <ExitFocus />
        {back ? (
          <div className="-ms-1 flex shrink-0 print:hidden">
            <Button {...wayBack} />
          </div>
        ) : null}
        <div
          className={cn(
            'flex min-w-0 flex-1 items-center gap-1 group-has-[[data-slot=bar-actions]>*]/head:lg:me-3',
            search ? 'lg:basis-auto' : 'lg:@container/title',
            !large && (back ? 'ms-2 lg:ms-3' : 'ms-1 lg:ms-0'),
            back &&
              'large-text:group-has-[[data-slot=head-actions]]/head:order-last large-text:group-has-[[data-slot=head-actions]]/head:basis-full large-text:group-has-[[data-slot=head-actions]]/head:ms-0',
          )}
        >
          <h1
            {...pageHeading}
            className={cn(
              'min-w-0 origin-left outline-none transition-[scale] duration-quick ease-out',
              scrolled && large && !back && 'max-lg:scale-65',
              large
                ? 'line-clamp-2 large-text:line-clamp-3 text-3xl small-phone:text-2xl narrow-phone:text-xl large-text:text-[min(var(--text-2xl),12vw)] large-text:leading-tight lg:text-3xl font-semibold tracking-title text-balance wrap-break-word hyphens-long-words'
                : 'line-clamp-2 text-balance lg:block lg:truncate text-lg leading-tight font-semibold wrap-break-word large-text:line-clamp-3 large-text:text-[7.5vw] narrow-phone:hyphens-longest-words lg:text-3xl lg:font-semibold lg:tracking-title',
              large &&
                back &&
                'max-lg:text-lg small-phone:text-lg narrow-phone:text-lg large-text:text-[7.5vw]',
              titleStyle !== 'on-page' &&
                column !== 'at-every-size' && [search ? SIZE_BESIDE_SEARCH : sizeForRoom(title)],
              column === 'at-every-size' && 'lg:line-clamp-3 lg:whitespace-normal',
              titleStyle === 'on-page' && 'sr-only',
              titleStyle === 'on-page-phone' && 'max-lg:sr-only',
            )}
          >
            {unbroken(title)}
          </h1>
          {folded === null ? null : (
            <p
              aria-hidden
              className={cn(
                'min-w-0 truncate text-lg leading-tight font-semibold transition-[opacity,translate] duration-quick ease-out starting:translate-y-2 starting:opacity-0 large-text:text-[7.5vw] print:hidden',
                titleStyle === 'on-page-phone' && 'lg:hidden',
              )}
            >
              {folded}
            </p>
          )}
          {info ? (
            <InfoTip name={title} beside="title" className="ms-2 print:hidden">
              {info}
            </InfoTip>
          ) : null}
          {count ? (
            <span
              className={cn(
                'ms-3 shrink-0 text-lg whitespace-nowrap text-muted-foreground tabular-nums max-lg:text-sm',
                search && 'lg:@max-3xl/head:hidden',
              )}
            >
              {count}
            </span>
          ) : null}
        </div>
        {search ? (
          <div className="ms-4 w-80 min-w-52 shrink-[9999] @3xl/head:has-[ul]:w-104">{search}</div>
        ) : null}
        <div
          ref={placeHeader}
          data-slot="bar-actions"
          className="peer/bar ms-auto hidden shrink-0 items-center gap-2 lg:flex lg:empty:hidden print:hidden"
        />
        {acts ? (
          <div
            data-slot="head-actions"
            className={cn(
              'flex shrink-0 items-center gap-2 small-phone:gap-0 max-lg:not-has-[:is(.bg-primary,.bg-play,.bg-muted):last-child]:-me-1 print:hidden',
              large
                ? 'ms-auto lg:not-peer-empty/bar:ms-2'
                : 'ms-2 small-phone:ms-0 large-text:ms-auto',
            )}
          >
            {edit?.editing ? null : tools}
            {edit?.editing ? null : settings}
            {edit ? <EditWord action={edit} beside={Boolean(tools || settings || more)} /> : null}
            {edit?.editing ? null : more}
          </div>
        ) : null}
      </div>
    </header>
  )
}

function ExitFocus() {
  const { t } = useTranslation('common')
  const on = useFocusMode()
  if (!on) return null
  return (
    <div className="-ms-1 me-3 hidden shrink-0 lg:flex print:hidden">
      <Button label={t('nav.exitFocus')} icon={Minimize} onClick={() => setFocusMode(false)} />
    </div>
  )
}

function EditWord({ action, beside }: { action: EditAction; beside: boolean }) {
  const { t } = useTranslation('common')
  useFocusKept(action.editing)
  if (!action.editing)
    return (
      <Button
        tone="outline"
        icon={Pencil}
        className={cn(
          'shrink-0 narrow-phone:size-11 narrow-phone:px-0',
          beside && 'max-lg:size-11 max-lg:px-0',
        )}
        onClick={action.onEdit}
      >
        <span className={cn('narrow-phone:sr-only', beside && 'max-lg:sr-only')}>
          {action.label ?? t('editMode.edit')}
        </span>
      </Button>
    )
  return (
    <>
      {action.publish}
      <Button
        tone="outline"
        disabled={action.disabled === true}
        className="shrink-0"
        onClick={action.onDone}
      >
        {t('editMode.done')}
      </Button>
    </>
  )
}
