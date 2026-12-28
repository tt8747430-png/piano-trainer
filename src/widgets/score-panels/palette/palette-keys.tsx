import { use, type ComponentProps, type ReactNode } from 'react'
import {
  selectPaletteNames,
  selectSectionFolded,
  useSettings,
  useSettingsStoreApi,
} from '@/entities/settings'
import { notePaletteToolUsed, setSectionFolded } from '@/features/preferences'
import { cn, SLOT_HOOK } from '@piano/ui/lib'
import { hasFinePointer } from '@/shared/lib'
import { Button, Group, TileGrid, ToolsPaused } from '@piano/ui'
import {
  type PaletteCategory,
  type CommandId,
  useCommand,
  CATEGORY_HOOK,
} from '@/features/edit-score'
import { ChevronDown } from 'lucide-react'
import { Popover, PopoverContent, PopoverTrigger } from '@piano/ui/primitives/popover'
import {
  FreeTiles,
  InZone,
  RecentTools,
  WrittenTools,
  useKeyTip,
  usePaletteForm,
  PaletteFormContext,
} from './palette-form'
import { useTileDrag } from './use-tile-drag'

const TILE =
  'min-w-12 shrink-0 px-2 text-muted-foreground hover:text-foreground focus-visible:-outline-offset-3 landscape-phone:min-w-11'

const BAR_TILE = 'shrink-0 px-1.5 focus-visible:-outline-offset-3'

const WRITTEN_TILE =
  'h-auto min-h-10 w-full justify-start gap-2 px-2 py-1 pointer-coarse:min-h-11 [&>span:first-child]:grid [&>span:first-child]:w-7 [&>span:first-child]:shrink-0 [&>span:first-child]:place-items-center'

const WIDE = 'min-w-24 px-3'

const WIDE_TILES = 'landscape-phone:grid-cols-[repeat(auto-fill,minmax(4.75rem,1fr))]'
const FREE_COLUMNS = {
  3: `grid-cols-3 ${WIDE_TILES}`,
  4: 'grid-cols-4 landscape-phone:grid-cols-[repeat(auto-fill,minmax(3.5rem,1fr))]',
  words:
    'grid-cols-[repeat(auto-fill,minmax(7rem,1fr))] [&>[data-span=wide]]:col-span-1 [&>[data-span=wide]]:px-1',
} as const

const NAMED_TILE =
  'grid h-auto min-h-11 min-w-0 grid-cols-[minmax(2.5rem,max-content)_minmax(0,1fr)] justify-items-center gap-2 py-1 ps-2 pe-3'

export const SERIF_SIGN = 'font-score text-lg font-bold leading-none'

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
        'flex scroll-mt-2 flex-col gap-2',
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
  const inRecent = use(RecentTools) !== null
  const free = use(FreeTiles)
  const names = useSettings(selectPaletteNames)
  const outer = use(WrittenTools)
  const keys = (
    <WrittenTools value={names && !inRecent ? 'named-tile' : outer}>{children}</WrittenTools>
  )
  if (inRecent)
    return (
      <div role={label ? 'group' : undefined} aria-label={label} className="contents">
        {keys}
      </div>
    )
  return (
    <TileGrid
      label={label}
      {...SLOT_HOOK.on('key-grid')}
      className={cn(
        !names && free !== 'words' && '[&>[data-span=wide]]:col-span-2',
        names
          ? 'grid-cols-[repeat(auto-fill,minmax(min(100%,11rem),1fr))]'
          : free !== null
            ? FREE_COLUMNS[free]
            : fit
              ? 'grid-cols-[repeat(auto-fill,minmax(2.75rem,1fr))]'
              : 'grid-cols-8 pointer-coarse:grid-cols-[repeat(auto-fill,minmax(2.75rem,1fr))]',
      )}
    >
      {keys}
    </TileGrid>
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
    <TileGrid
      className={cn(
        written === 'name' &&
          'grid-cols-2 *:gap-1.5 *:px-1.5 *:last:odd:col-span-2 [&_[data-slot=tool-name]]:text-sm/tight',
      )}
    >
      <WrittenTools value={written}>{children}</WrittenTools>
    </TileGrid>
  )
}

const WRITTEN_TILES = {
  name: { wording: 'name', tile: WRITTEN_TILE },
  reason: { wording: 'reason', tile: WRITTEN_TILE },
  'named-tile': { wording: 'name', tile: NAMED_TILE },
} as const

const UNWRITTEN = { wording: undefined, tile: undefined }

function useWritten() {
  const look = use(WrittenTools)
  return look === undefined ? UNWRITTEN : WRITTEN_TILES[look]
}

const SIZES = {
  bar: 'size-11 text-2xl font-normal leading-none',
  tile: "h-12 min-w-0 px-1 text-2xl font-normal leading-none landscape-phone:h-11 [&_svg:not([class*='size-'])]:size-5",
} as const

const NAME =
  'flex min-w-0 flex-1 flex-col justify-self-start text-left text-sm/tight font-normal whitespace-normal not-italic text-pretty wrap-break-word hyphens-auto'

type SignKeyProps = {
  label: string
  tip: string
  description?: string
  pressed?: boolean
  reason?: string | undefined
  size: keyof typeof SIZES
  children: ReactNode
} & Omit<ComponentProps<'button'>, 'aria-label' | 'aria-pressed' | 'title' | 'children'>

function SignKey({
  label,
  tip,
  description,
  reason,
  size,
  className,
  children,
  ...props
}: SignKeyProps) {
  const paused = use(ToolsPaused)
  const { wording } = useWritten()
  const why = reason ?? paused ?? undefined
  const look = {
    ...props,
    ...(why ? { reason: why } : {}),
    tone: 'ghost',
    label,
    title: description ?? tip,
    icon: <>{children}</>,
    className: cn(SIZES[size], className),
  } as const
  if (wording === undefined) return <Button {...look} />
  return (
    <Button {...look}>
      <span data-slot="tool-name" className={NAME}>
        {label}
        {wording === 'reason' && why ? (
          <span className="text-xs/tight text-muted-foreground">{why}</span>
        ) : null}
      </span>
    </Button>
  )
}

export function PaletteKey({
  label,
  command,
  recentName,
  className,
  span,
  corner,
  children,
  onClick,
  ...props
}: Omit<SignKeyProps, 'tip' | 'size'> & {
  command?: CommandId | undefined
  recentName?: string
  span?: 'wide'
  corner?: ReactNode
}) {
  const settings = useSettingsStoreApi()
  const recent = use(RecentTools)
  const tip = useKeyTip(label, command)
  const form = usePaletteForm()
  const { tile } = useWritten()
  const drag = useTileDrag(children)
  const name = recentName ?? command
  const place = recent === null || name === undefined ? -1 : recent.indexOf(name)
  if (recent !== null && place < 0) return null
  const order = recent === null ? undefined : { order: place }
  const key = (
    <SignKey
      label={label}
      data-span={span}
      tip={tip}
      size={tile !== undefined || form === 'grid' ? 'tile' : 'bar'}
      className={cn(
        tile ?? (form === 'grid' ? TILE : BAR_TILE),
        span === 'wide' && !tile && WIDE,
        corner && ['w-full rounded-none', tile && 'pe-6'],
        className,
      )}
      style={corner ? undefined : order}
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
    </SignKey>
  )
  return (
    <>
      {corner ? (
        <span data-span={span} style={order} className="relative grid">
          {key}
          {corner}
        </span>
      ) : (
        key
      )}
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
      reason={state.enabled ? undefined : reason}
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
  upright = false,
  face,
  children,
}: {
  label: string
  pressed: boolean
  span?: 'wide'
  upright?: boolean
  face: ReactNode
  children: ReactNode
}) {
  return (
    <Popover>
      <PopoverTrigger
        render={
          <PaletteKey label={label} pressed={pressed} {...(span && { span })}>
            {upright ? (
              face
            ) : (
              <span aria-hidden className="flex items-center gap-0.5">
                {face}
                <ChevronDown className="size-3.5!" strokeWidth={2.5} />
              </span>
            )}
          </PaletteKey>
        }
      />
      <PopoverContent
        aria-label={label}
        side={upright ? 'right' : 'top'}
        className="w-72 max-w-[calc(100vw-2rem)] p-3"
      >
        <PaletteFormContext value="grid">{children}</PaletteFormContext>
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
}: Omit<SignKeyProps, 'tip' | 'size' | 'className'> & {
  command?: CommandId | undefined
}) {
  const tip = useKeyTip(label, command)
  const drag = useTileDrag(children)
  const { tile } = useWritten()
  if (use(RecentTools) !== null) return null
  return (
    <>
      <SignKey
        label={label}
        tip={tip}
        data-span="wide"
        {...(onClick ? { onPointerDown: drag.onPointerDown } : {})}
        onClick={onClick}
        size="tile"
        className={cn('focus-visible:z-raised', tile ?? cn(TILE, WIDE), 'text-foreground/80')}
        {...props}
      >
        <span aria-hidden className="flex h-9 shrink-0 justify-center">
          {children}
        </span>
      </SignKey>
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
            ? 'font-score text-lg leading-tight font-bold'
            : 'font-score text-sm leading-tight font-semibold italic',
      )}
    >
      {text}
    </span>
  )
}

export function FoldingPaletteGroup({
  fold,
  title,
  children,
}: {
  fold: string
  title: string
  children: ReactNode
}) {
  if (!use(InZone)) return children
  return (
    <PaletteFold
      fold={fold}
      title={title}
      edge="-mx-4 mt-1 [[data-slot=group]+&]:-mt-2"
      inset="px-4"
    >
      {children}
    </PaletteFold>
  )
}

export function PaletteFold({
  fold,
  title,
  edge = '-mx-(--edge)',
  inset = 'px-(--edge)',
  children,
}: {
  fold: string
  title: string
  edge?: string
  inset?: string
  children: ReactNode
}) {
  const settings = useSettingsStoreApi()
  const shut = useSettings(selectSectionFolded(fold))
  return (
    <Group
      surface="bare"
      tag="h3"
      title={title}
      fold={{ open: !shut, toggle: () => setSectionFolded(settings, fold, !shut) }}
      className={cn('gap-1 border-t border-border has-data-panel-open:pb-4', edge, inset)}
    >
      {children}
    </Group>
  )
}
