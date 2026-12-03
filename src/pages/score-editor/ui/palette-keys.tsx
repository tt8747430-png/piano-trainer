import { use, type ComponentProps, type ReactNode } from 'react'
import { cn } from '@/shared/lib'
import { useSettingsStoreApi } from '@/entities/settings'
import { notePaletteToolUsed } from '@/features/set-preference'
import { InfoTip, KeysWait, ToolKey } from '@/shared/ui'
import type { PaletteCategory } from '../model/palette-categories'
import type { Tool } from '../model/shortcuts'
import { PaletteTipSide, RecentTools, useKeyTip, usePaletteForm } from './palette-form'

/** What is chosen on the music (the Editor board, Flat's palette): the glyph in ink on a sand wash. */
const PRESSED = 'aria-pressed:bg-muted aria-pressed:text-foreground aria-pressed:hover:bg-muted'

/**
 * A tool (the Editor board, Flat's palette): a bare glyph 48px square in soft ink, no tile; in the
 * row a rounded wash when chosen, in a section a cell of its ruled table.
 */
const TILE =
  'h-12 min-w-12 shrink-0 rounded-control border-0 bg-transparent px-2 text-muted-foreground shadow-none hover:bg-accent hover:text-foreground focus-visible:-outline-offset-3 active:scale-100 landscape-phone:h-11 landscape-phone:min-w-11'

/** A tool in the laptop's toolbar (EditorLaptop's TOOLB 44): ink, 12 round; chosen, white and lifted. */
const TOOLBAR_TILE =
  'size-11 shrink-0 rounded-control border-0 bg-transparent p-0 text-foreground shadow-none hover:bg-card/60 active:scale-100 aria-pressed:bg-card aria-pressed:shadow-[0_1px_2px_rgba(51,41,33,.18),0_0_0_0.5px_rgba(51,41,33,.08)] aria-pressed:hover:bg-card'

/**
 * A tool in the phone palette's note-input row (the Editor board's ESS('phone'), TOOLB 44): a bare
 * glyph in ink, 12 round, 6 in at its sides; chosen, honey-deep, with no wash.
 */
const BAR_TILE =
  'h-11 min-w-11 shrink-0 rounded-control border-0 bg-transparent px-1.5 text-foreground shadow-none hover:bg-accent active:scale-100 aria-pressed:text-bar-on'

/** A tile two wide: a term's words, a barline's drawing. */
const WIDE = 'min-w-24 px-3'

/**
 * A category's tools (ADR 0114, R31-E), the one chosen in the palette: a region named for it, its
 * sections each a titled grid (`GroupName` over a `KeyGrid`).
 */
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
      data-category={category}
      className="flex scroll-mt-2 flex-col gap-2 pb-1"
    >
      {children}
    </section>
  )
}

/**
 * A section's title over its grid (Flat's Notation, Pitch and representation), with what its tools
 * do in the ⓘ beside it (ADR 0096); nothing in Recent.
 */
export function GroupName({ name, info }: { name: string; info?: ReactNode }) {
  const recent = use(RecentTools) !== null
  if (recent) return null
  return (
    <div className="flex min-h-6 items-center gap-1.5 pt-1">
      <h3 className="font-sans text-subhead leading-tight font-semibold">{name}</h3>
      {info ? <InfoTip name={name}>{info}</InfoTip> : null}
    </div>
  )
}

/**
 * A group of keys (the Editor board, Flat's palettes): one ruled table of 44px-wide cells in a
 * hairline box, a wide key two cells; in Recent, in line with the others.
 */
export function KeyGrid({ label, children }: { label?: string | undefined; children: ReactNode }) {
  const group = { role: label ? 'group' : undefined, 'aria-label': label }
  // Inside Recent's grid, a category's own grids give their keys to it; every key, however deep,
  // narrows to its 44 cell.
  const inRecent = use(RecentTools) !== null
  return (
    <div
      {...group}
      data-slot="key-grid"
      className={
        inRecent
          ? 'contents'
          : 'grid grid-cols-[repeat(auto-fill,minmax(2.75rem,1fr))] overflow-hidden rounded-card border border-hairline bg-card [&_button]:min-w-0! [&>*]:rounded-none! [&>*]:shadow-[1px_0_0_var(--color-hairline),0_1px_0_var(--color-hairline)]! [&>[data-span=wide]]:col-span-2'
      }
    >
      {children}
    </div>
  )
}

/**
 * A palette's key (`ToolKey`): a tile, in a section and in the row alike. Its tooltip names it, then its shortcut (`tool`, Flat's). A key that cannot act on what is
 * chosen stays in its place, greyed, its tooltip saying why (`KeysWait`, loop round 31, Flat's).
 * Used, it goes first in Recent by its `id` (else its shortcut's name); in Recent it stands only
 * when among the tools used last, in their order, and using it there leaves the order as it is, so
 * nothing moves under the finger.
 */
export function PaletteKey({
  label,
  tool,
  id,
  className,
  span,
  children,
  onClick,
  ...props
}: ComponentProps<typeof ToolKey> & { tool?: Tool; id?: string; span?: 'wide' }) {
  const settings = useSettingsStoreApi()
  const recent = use(RecentTools)
  const tip = useKeyTip(label, tool)
  const tipSide = use(PaletteTipSide)
  const form = usePaletteForm()
  const name = id ?? tool
  const place = recent === null || name === undefined ? -1 : recent.indexOf(name)
  if (recent !== null && place < 0) return null
  return (
    <ToolKey
      label={label}
      data-span={span}
      tip={tip}
      tipSide={tipSide}
      className={cn(
        form === 'toolbar' ? TOOLBAR_TILE : form === 'bar' ? BAR_TILE : cn(TILE, PRESSED),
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
      {...props}
    >
      {children}
    </ToolKey>
  )
}

/**
 * A sign's key (ADR 0115, 0114): the sign drawn on a short staff (`children`), named in its tooltip
 * and to a screen reader. A wide tile. Pressed where it is so already.
 */
export function SignTile({
  label,
  tool,
  pressed,
  children,
  ...props
}: {
  /** Its name for a screen reader and its tooltip. */
  label: string
  /** Its shortcut, named in its tooltip. */
  tool?: Tool | undefined
  pressed?: boolean
  children: ReactNode
} & Omit<
  ComponentProps<'button'>,
  'aria-label' | 'aria-pressed' | 'title' | 'disabled' | 'children'
>) {
  const tip = useKeyTip(label, tool)
  const wait = use(KeysWait)
  // A sign set once (a clef, a key) is never among Recent's tools.
  if (use(RecentTools) !== null) return null
  return (
    <button
      type="button"
      aria-label={label}
      title={wait === null ? tip : `${label}: ${wait}`}
      aria-pressed={pressed}
      aria-disabled={wait !== null || undefined}
      data-span="wide"
      {...props}
      onClick={wait === null ? props.onClick : undefined}
      className={cn(
        'flex min-w-0 items-center justify-center px-1 text-foreground/80 transition-colors duration-150 ease-out hover:bg-accent hover:text-foreground focus-visible:z-10 focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-ring disabled:text-muted-foreground/40 disabled:hover:bg-transparent aria-disabled:cursor-not-allowed aria-disabled:text-muted-foreground/40 aria-disabled:hover:bg-transparent motion-reduce:transition-none',
        TILE,
        WIDE,
        PRESSED,
      )}
    >
      <span aria-hidden className="flex h-9 shrink-0 justify-center">
        {children}
      </span>
    </button>
  )
}

/**
 * A term's key (ADR 0096): the term alone as a score prints it, two cells wide, its name for a screen
 * reader, what it means (`meaning`: dolce, sweetly) its tooltip and a screen reader's description.
 */
export function TermKey({
  label,
  term,
  meaning,
  tool,
  onClick,
}: {
  label: string
  term: string
  meaning: string
  tool?: Tool
  onClick: () => void
}) {
  return (
    <PaletteKey
      label={label}
      tool={tool}
      description={meaning}
      span="wide"
      onClick={onClick}
      className="whitespace-nowrap"
    >
      <Printed text={term} />
    </PaletteKey>
  )
}

/** Words as a score prints them, as a key's picture: a serif's bold italic, or a music glyph. */
export function Printed({ text, music = false }: { text: string; music?: boolean }) {
  return (
    <span
      className={cn(
        'text-center',
        music
          ? 'font-music text-3xl leading-none'
          : 'font-display text-sm leading-tight font-semibold italic',
      )}
    >
      {text}
    </span>
  )
}
