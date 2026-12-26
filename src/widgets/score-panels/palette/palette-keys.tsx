import { use, type ComponentProps, type ReactNode } from 'react'
import {
  selectPaletteNames,
  selectSectionFolded,
  useSettings,
  useSettingsStoreApi,
} from '@/entities/settings'
import { notePaletteToolUsed, setSectionFolded } from '@/features/preferences'
import { cn, SLOT_HOOK, hasFinePointer } from '@/shared/lib'
import { ToolKey } from '@/shared/ui'
import {
  type PaletteCategory,
  type CommandId,
  useCommand,
  CATEGORY_HOOK,
} from '@/features/edit-score'
import { ChevronDown } from 'lucide-react'
import { Popover, PopoverContent, PopoverTrigger } from '@/shared/ui/primitives/popover'
import {
  FreeTiles,
  InZone,
  PaletteTipSide,
  RecentTools,
  WrittenTools,
  useKeyTip,
  usePaletteForm,
} from './palette-form'
import { useTileDrag } from './use-tile-drag'

const PRESSED = 'aria-pressed:bg-muted aria-pressed:text-foreground aria-pressed:hover:bg-muted'

const TILE =
  'h-12 min-w-12 shrink-0 rounded-control border-0 bg-transparent px-2 text-muted-foreground shadow-none hover:bg-accent hover:text-foreground focus-visible:-outline-offset-3 active:scale-100 landscape-phone:h-11 landscape-phone:min-w-11'

const TOOLBAR_TILE =
  'size-11 shrink-0 rounded-control border-0 bg-transparent p-0 text-foreground shadow-none hover:bg-card/60 active:scale-100 aria-pressed:bg-chosen-segment aria-pressed:elevation-thumb aria-pressed:hover:bg-chosen-segment focus-visible:-outline-offset-3'

const BAR_TILE =
  'h-11 min-w-11 shrink-0 rounded-control border-0 bg-transparent px-1.5 text-foreground shadow-none hover:bg-accent active:scale-100 aria-pressed:bg-transparent aria-pressed:text-bar-on focus-visible:-outline-offset-3'

const WRITTEN_TILE =
  'flex h-auto min-h-10 w-full items-center justify-start gap-2 rounded-none border-0 bg-transparent px-2 py-1 text-foreground shadow-none hover:bg-muted active:scale-100 aria-pressed:hover:bg-muted focus-visible:-outline-offset-3 [&>span:first-child]:grid [&>span:first-child]:w-7 [&>span:first-child]:shrink-0 [&>span:first-child]:place-items-center'

const WIDE = 'min-w-24 px-3'

const WIDE_TILES = 'landscape-phone:grid-cols-[repeat(auto-fill,minmax(4.75rem,1fr))]'
const FREE_COLUMNS = {
  2: `grid-cols-2 ${WIDE_TILES}`,
  3: `grid-cols-3 ${WIDE_TILES}`,
  4: 'grid-cols-4 landscape-phone:grid-cols-[repeat(auto-fill,minmax(3.5rem,1fr))]',
} as const

const NAMED =
  'grid-cols-2 [&_button]:grid! [&_button]:h-auto! [&_button]:min-h-11 [&_button]:grid-cols-[minmax(2.5rem,max-content)_minmax(0,1fr)] [&_button]:items-center [&_button]:justify-items-center [&_button]:gap-2 [&_button]:py-1 [&_button]:ps-2! [&_button]:pe-3! [&_[data-slot=tool-name]]:not-sr-only [&_[data-slot=tool-name]]:min-w-0! [&_[data-slot=tool-name]]:max-w-full [&_[data-slot=tool-name]]:justify-self-start [&_[data-slot=tool-name]]:text-left [&_[data-slot=tool-name]]:leading-tight [&_[data-slot=tool-name]]:text-pretty [&_[data-slot=tool-name]]:hyphens-auto [&_[data-slot=tool-name]]:wrap-anywhere [&_[data-slot=tool-name]]:whitespace-normal [&_[data-slot=tool-name]]:font-sans [&_[data-slot=tool-name]]:text-sm [&_[data-slot=tool-name]]:font-normal [&_[data-slot=tool-name]]:not-italic [&_[data-slot=tool-name]]:text-foreground'

export const SERIF_SIGN = 'font-display text-lg font-bold leading-none'

export function PaletteSection({
  category,
  title,
  children,
}: {
  category: PaletteCategory
  title: string
  children: ReactNode
}) {
  return (
    <section
      aria-label={title}
      {...CATEGORY_HOOK.on(category)}
      className={cn(
        'flex scroll-mt-2 flex-col gap-2 pb-1',
        category === 'recent' &&
          '[&:has([data-slot=key-grid]):not(:has([data-slot=key-grid]_button))]:hidden',
      )}
    >
      {children}
    </section>
  )
}

export function KeyGrid({
  label,
  fit = false,
  children,
}: {
  label?: string | undefined
  fit?: boolean
  children: ReactNode
}) {
  const group = { role: label ? 'group' : undefined, 'aria-label': label }
  const inRecent = use(RecentTools) !== null
  const free = use(FreeTiles)
  const names = useSettings(selectPaletteNames)
  return (
    <div
      {...group}
      {...SLOT_HOOK.on('key-grid')}
      className={
        inRecent
          ? 'contents'
          : cn(
              'grid empty:hidden overflow-hidden has-focus-visible:overflow-visible rounded-control border border-hairline bg-card [&_button]:min-w-0! [&>*,&_div.contents>*]:rounded-none! [&>*,&_div.contents>*]:shadow-[1px_0_0_var(--color-hairline),0_1px_0_var(--color-hairline)]! [&>[data-span=wide]]:col-span-2',
              names
                ? NAMED
                : free !== null
                  ? FREE_COLUMNS[free]
                  : fit
                    ? 'grid-cols-[repeat(auto-fill,minmax(2.75rem,1fr))]'
                    : 'grid-cols-8 pointer-coarse:grid-cols-[repeat(auto-fill,minmax(2.75rem,1fr))]',
            )
      }
    >
      {children}
    </div>
  )
}

export function WrittenKeys({
  written,
  children,
}: {
  written: 'name' | 'reason'
  children: ReactNode
}) {
  return (
    <div
      className={cn(
        'grid gap-px overflow-hidden rounded-control border border-hairline bg-hairline has-focus-visible:overflow-visible *:bg-card!',
        written === 'name' &&
          'grid-cols-2 *:gap-1.5 *:px-1.5 *:last:odd:col-span-2 [&_[data-slot=tool-name]]:text-footnote/tight',
      )}
    >
      <WrittenTools value={written}>{children}</WrittenTools>
    </div>
  )
}

export function PaletteKey({
  label,
  command,
  recentName,
  className,
  span,
  children,
  onClick,
  ...props
}: ComponentProps<typeof ToolKey> & {
  command?: CommandId | undefined
  recentName?: string
  span?: 'wide'
}) {
  const settings = useSettingsStoreApi()
  const recent = use(RecentTools)
  const tip = useKeyTip(label, command)
  const tipSide = use(PaletteTipSide)
  const form = usePaletteForm()
  const written = use(WrittenTools)
  const drag = useTileDrag(children)
  const name = recentName ?? command
  const place = recent === null || name === undefined ? -1 : recent.indexOf(name)
  if (recent !== null && place < 0) return null
  return (
    <>
      <ToolKey
        label={label}
        data-span={span}
        tip={tip}
        tipSide={tipSide}
        written={written}
        className={cn(
          written
            ? WRITTEN_TILE
            : form === 'toolbar'
              ? TOOLBAR_TILE
              : form === 'bar'
                ? BAR_TILE
                : cn(TILE, PRESSED),
          span === 'wide' && WIDE,
          className,
        )}
        style={recent === null ? undefined : { order: place }}
        onClick={
          onClick &&
          ((event) => {
            onClick(event)
            if (name !== undefined && recent === null) notePaletteToolUsed(settings, name)
          })
        }
        {...(onClick ? { onPointerDown: drag.onPointerDown } : {})}
        {...props}
      >
        {children}
      </ToolKey>
      {drag.ghost}
    </>
  )
}

export function CommandKey({
  command,
  recentName,
  span,
  className,
  children,
}: {
  command: CommandId
  recentName?: string
  span?: 'wide'
  className?: string
  children: ReactNode
}) {
  const { label, state, reason, run } = useCommand(command)
  if (!state.shown) return null
  return (
    <PaletteKey
      label={label}
      command={command}
      {...(recentName === undefined ? {} : { recentName })}
      {...(span && { span })}
      {...(className === undefined ? {} : { className })}
      {...(state.checked === undefined ? {} : { pressed: state.checked })}
      disabled={!state.enabled}
      reason={reason}
      onClick={() => run(hasFinePointer() ? 'pointer' : 'touch')}
    >
      {children}
    </PaletteKey>
  )
}

export function PopoverKey({
  label,
  pressed,
  span,
  face,
  children,
}: {
  label: string
  pressed: boolean
  span?: 'wide'
  face: ReactNode
  children: ReactNode
}) {
  return (
    <Popover>
      <PopoverTrigger
        render={
          <PaletteKey label={label} pressed={pressed} {...(span && { span })}>
            <span aria-hidden className="flex items-center gap-0.5">
              {face}
              <ChevronDown className="size-3.5!" strokeWidth={2.5} />
            </span>
          </PaletteKey>
        }
      />
      <PopoverContent aria-label={label} side="top" className="w-72 max-w-[calc(100vw-2rem)] p-3">
        {children}
      </PopoverContent>
    </Popover>
  )
}

export function SignTile({
  label,
  command,
  children,
  onClick,
  ...props
}: Omit<ComponentProps<typeof ToolKey>, 'tip' | 'className'> & {
  command?: CommandId | undefined
}) {
  const tip = useKeyTip(label, command)
  const drag = useTileDrag(children)
  if (use(RecentTools) !== null) return null
  return (
    <>
      <ToolKey
        label={label}
        tip={tip}
        data-span="wide"
        {...(onClick ? { onPointerDown: drag.onPointerDown } : {})}
        onClick={onClick}
        className={cn(
          'flex min-w-0 items-center justify-center px-1 text-foreground/80 hover:text-foreground focus-visible:z-10',
          TILE,
          WIDE,
          PRESSED,
        )}
        {...props}
      >
        <span aria-hidden className="flex h-9 shrink-0 justify-center">
          {children}
        </span>
      </ToolKey>
      {drag.ghost}
    </>
  )
}

export function TermKey({
  label,
  term,
  meaning,
  upright = false,
  onClick,
}: {
  label: string
  term: string
  meaning: string
  upright?: boolean
  onClick: () => void
}) {
  return (
    <PaletteKey
      label={label}
      description={meaning}
      {...(!upright && { span: 'wide' as const })}
      onClick={onClick}
      className="whitespace-nowrap"
    >
      <Printed text={term} upright={upright} />
    </PaletteKey>
  )
}

export function Printed({
  text,
  music = false,
  upright = false,
}: {
  text: string
  music?: boolean
  upright?: boolean
}) {
  return (
    <span
      className={cn(
        'text-center',
        music
          ? 'font-music text-3xl leading-none'
          : upright
            ? 'font-display text-lg leading-tight font-bold'
            : 'font-display text-sm leading-tight font-semibold italic',
      )}
    >
      {text}
    </span>
  )
}

export function PanelGroup({
  fold,
  title,
  children,
}: {
  fold: string
  title: string
  children: ReactNode
}) {
  const zone = use(InZone)
  const shut = useSettings(selectSectionFolded(fold))
  if (!zone) return children
  return (
    <div className="flex flex-col gap-3">
      <FoldHead fold={fold} title={title} zone />
      {shut ? null : children}
    </div>
  )
}

export function FoldHead({
  fold,
  title,
  zone = false,
}: {
  fold: string
  title: string
  zone?: boolean
}) {
  const settings = useSettingsStoreApi()
  const shut = useSettings(selectSectionFolded(fold))
  return (
    <h3 className="-my-1.5">
      <button
        type="button"
        aria-expanded={!shut}
        onClick={() => setSectionFolded(settings, fold, !shut)}
        className={cn(
          'flex min-h-11 items-center justify-between gap-2 text-start large-text:py-1.5 font-sans text-subhead leading-tight font-semibold text-foreground focus-visible:-outline-offset-3',
          zone
            ? '-mx-4 w-[calc(100%+--spacing(8))] px-4'
            : '-mx-(--edge) w-[calc(100%+2*var(--edge))] px-(--edge)',
          shut ? 'line-b' : 'bg-muted',
        )}
      >
        {title}
        <ChevronDown
          aria-hidden
          className={cn(
            'size-5 shrink-0 text-muted-foreground transition-transform duration-quick ease-out motion-reduce:transition-none',
            shut && '-rotate-90',
          )}
        />
      </button>
    </h3>
  )
}
