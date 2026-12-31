import { useTileDrag, type PickerGroup } from '@piano/ui/music'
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
  chooseNoteAt,
  type PaletteCategory,
  type CommandId,
  restForField,
  useCommand,
  useEditorState,
  CATEGORY_HOOK,
} from '@/features/edit-score'
import { ChevronDown } from 'lucide-react'
import { Popover, PopoverContent, PopoverTrigger } from '@piano/ui/primitives/popover'
import { useTranslation } from 'react-i18next'
import { faceOf, type PaletteCommand } from './faces/command-faces'
import { PaletteAt } from './PaletteAt'
import { useKeyTip, usePalettePlace } from './palette-place'
import { useNotesChosen } from './use-notes-chosen'

const TILE = 'px-2'

const BAR_TILE = 'shrink-0 px-2 focus-visible:-outline-offset-3'

const WRITTEN_TILE =
  'h-auto min-h-10 justify-start gap-2 px-2 py-1 pointer-coarse:min-h-11 [&>span:first-child]:grid [&>span:first-child]:w-7 [&>span:first-child]:shrink-0 [&>span:first-child]:place-items-center'

const WIDE = 'px-3'

const WIDE_TILES = 'landscape-phone:grid-cols-[repeat(auto-fill,minmax(4.75rem,1fr))]'
const FREE_COLUMNS = {
  3: `grid-cols-3 even-rows ${WIDE_TILES}`,
  4: 'grid-cols-4 even-rows landscape-phone:grid-cols-[repeat(auto-fill,minmax(3.5rem,1fr))]',
  words:
    'grid-cols-[repeat(auto-fill,minmax(7rem,1fr))] [&>[data-span=wide]]:col-span-1 [&>[data-span=wide]]:px-1',
} as const

const NAMED_TILE =
  'grid h-auto min-h-12 grid-cols-[minmax(3rem,max-content)_minmax(0,1fr)] justify-items-center gap-2 py-0 ps-1 pe-3 landscape-phone:h-auto'

const NAMED_WORD = 'flex flex-col items-start justify-center gap-1 px-3 py-2'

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
  const { columns: free, written } = usePalettePlace()
  const names = useSettings(selectPaletteNames)
  return (
    <TileGrid
      label={label}
      {...SLOT_HOOK.on('key-grid')}
      className={cn(
        '[&_[data-slot=note-value]]:text-[length:--spacing(6)]',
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
      <PaletteAt written={names ? 'named-tile' : written}>{children}</PaletteAt>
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
          'grid-cols-2 *:gap-1 *:px-1 *:last:odd:col-span-2 [&_[data-slot=tool-name]]:text-sm/tight [&_[data-slot=tool-name]]:tracking-title',
      )}
    >
      <PaletteAt written={written}>{children}</PaletteAt>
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
  const look = usePalettePlace().written
  return look === null ? UNWRITTEN : WRITTEN_TILES[look]
}

const SIZES = {
  bar: 'text-[length:--spacing(6)] font-normal leading-none',
  tile: "h-12 px-1 text-[length:--spacing(6)] font-normal leading-none landscape-phone:h-11 [&_svg:not([class*='size-'])]:size-5",
} as const

const NAME =
  'flex min-w-0 flex-1 flex-col justify-self-start text-left text-sm/tight font-normal whitespace-normal not-italic text-pretty wrap-break-word hyphens-auto'

type SignKeyProps = {
  label: string
  tip: string
  description?: string
  named?: string | undefined
  pressed?: boolean
  reason?: string | undefined
  size: keyof typeof SIZES
  children: ReactNode
} & Omit<ComponentProps<'button'>, 'aria-label' | 'aria-pressed' | 'title' | 'children'>

function SignKey({
  label,
  tip,
  description,
  named = label,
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
        {named}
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
  tool,
  className,
  span,
  choices,
  children,
  onClick,
  ...props
}: Omit<SignKeyProps, 'tip' | 'size'> & {
  command?: CommandId | undefined
  tool?: string | undefined
  span?: 'wide' | undefined
  choices?: ReactNode
}) {
  const settings = useSettingsStoreApi()
  const tip = useKeyTip(label, command)
  const form = usePalettePlace().form
  const { tile } = useWritten()
  const drag = useTileDrag(children, chooseNoteAt)
  const key = (
    <SignKey
      label={label}
      data-span={span}
      tip={tip}
      size={tile !== undefined || form === 'grid' ? 'tile' : 'bar'}
      className={cn(
        tile ?? (form === 'grid' ? TILE : BAR_TILE),
        span === 'wide' && !tile && WIDE,
        choices && 'border-0 pe-6',
        className,
      )}
      onClick={
        onClick &&
        ((event) => {
          onClick(event)
          if (tool !== undefined) notePaletteToolUsed(settings, tool)
        })
      }
      {...(onClick ? { onPointerDownCapture: drag.onPointerDownCapture } : {})}
      {...props}
    >
      {children}
    </SignKey>
  )
  return (
    <>
      {choices ? (
        <span data-span={span} className="relative grid">
          {key}
          {choices}
        </span>
      ) : (
        key
      )}
      {drag.ghost}
    </>
  )
}

export interface Remembered {
  readonly remembered?: boolean
}

export function CommandKey({
  command,
  picture = faceOf(command).picture,
  remembered = true,
}: Remembered & { command: PaletteCommand; picture?: ReactNode }) {
  const { t } = useTranslation('editor')
  const { label, state, reason, run } = useCommand(command)
  const chosen = useNotesChosen()
  const atRest = useEditorState((state) => restForField(state, 'words') !== null)
  const { span, needsNote } = faceOf(command)
  if (!state.shown) return null
  const waits = needsNote && !chosen && !atRest ? t('reason.chooseNote') : undefined
  return (
    <PaletteKey
      label={label}
      command={command}
      tool={remembered ? command : undefined}
      span={span}
      {...(state.checked === undefined ? {} : { pressed: state.checked })}
      disabled={!state.enabled}
      reason={state.enabled ? waits : reason}
      onClick={() => run(hasFinePointer() ? 'pointer' : 'touch')}
    >
      {picture}
    </PaletteKey>
  )
}

export function CommandKeys({ commands }: { commands: readonly PaletteCommand[] }) {
  return commands.map((command) => <CommandKey key={command} command={command} />)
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
        <PaletteAt form="grid">{children}</PaletteAt>
      </PopoverContent>
    </Popover>
  )
}

export function TermKey({
  label,
  term,
  meaning,
  upright = false,
  short = upright,
  ...props
}: {
  label: string
  term: string
  meaning: string
  upright?: boolean
  short?: boolean
  pressed?: boolean
  reason?: string | undefined
  onClick: () => void
}) {
  const named = usePalettePlace().written === 'named-tile'
  return (
    <PaletteKey
      label={label}
      description={meaning}
      named={meaning}
      span={short ? undefined : 'wide'}
      {...props}
      className={cn('whitespace-nowrap', named && NAMED_WORD)}
    >
      <Printed text={term} upright={upright} />
    </PaletteKey>
  )
}

function Printed({ text, upright = false }: { text: string; upright?: boolean }) {
  return (
    <span
      className={cn(
        'text-center',
        upright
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
  if (usePalettePlace().at !== 'zone') return children
  return (
    <PaletteFold fold={fold} title={title}>
      {children}
    </PaletteFold>
  )
}

export function HeadedPickerGroup({ id, title, children }: PickerGroup) {
  if (usePalettePlace().at === 'zone')
    return (
      <PaletteFold fold={id} title={title}>
        {children}
      </PaletteFold>
    )
  return (
    <div>
      <h4 aria-hidden className="pb-2 section-label">
        {title}
      </h4>
      {children}
    </div>
  )
}

export function KeyGroup({
  fold,
  title,
  children,
}: {
  fold: string
  title: string
  children: ReactNode
}) {
  return (
    <FoldingPaletteGroup fold={fold} title={title}>
      <KeyGrid label={title}>{children}</KeyGrid>
    </FoldingPaletteGroup>
  )
}

export function PaletteFold({
  fold,
  title,
  lined = false,
  children,
}: {
  fold: string
  title: string
  lined?: boolean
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
      className={cn(
        'gap-0',
        lined && '-mx-(--edge) border-t border-border px-(--edge) has-data-panel-open:pb-4',
      )}
    >
      {children}
    </Group>
  )
}
