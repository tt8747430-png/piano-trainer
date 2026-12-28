import { SoloIcon } from '@piano/ui/music'
import { DndContext } from '@dnd-kit/core'
import { restrictToVerticalAxis } from '@dnd-kit/modifiers'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { Ellipsis, Eye, EyeOff, Mic, Music, PencilLine, Plus } from 'lucide-react'
import { Fragment, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { cn, LAPTOP, useMediaQuery, useSortableItem } from '@piano/ui/lib'
import { useSortableList } from '@/shared/lib'
import {
  ActionMenu,
  DragHandle,
  KeysIcon,
  placeIn,
  useDragWords,
  type MenuAction,
  type MenuItem,
} from '@piano/ui'
import { Input } from '@piano/ui/primitives/input'

type StaffGlyph = 'voice' | 'piano' | 'staff'

export interface StaffRow {
  readonly key: string
  readonly name: string
  readonly detail?: string | undefined
  readonly group?: string | undefined
  readonly glyph: StaffGlyph
  readonly movable: boolean
  readonly solo: boolean
  readonly shown: boolean
  readonly onSolo: () => void
  readonly onShow: (shown: boolean) => void
  readonly onRename?: ((name: string) => void) | undefined
  readonly actions: readonly MenuItem[]
}

export interface StaffGroupHead {
  readonly key: string
  readonly name: string
  readonly actions: readonly MenuAction[]
}

const GLYPHS = { voice: Mic, piano: KeysIcon, staff: Music } as const

const BRACKETED = '-my-1 ms-6 py-1 ps-2 shadow-[inset_2px_0_0_var(--color-foreground)]'

const ROUND = 'grid shrink-0 cursor-pointer place-items-center rounded-control transition-colors'

function RowName({
  name,
  detail,
  renaming,
  onRename,
  onDone,
}: {
  name: string
  detail?: string | undefined
  renaming: boolean
  onRename?: ((name: string) => void) | undefined
  onDone: () => void
}) {
  const { t } = useTranslation('editor')
  const [text, setText] = useState(name)
  if (!renaming || !onRename)
    return (
      <span className="flex min-w-0 flex-1 flex-col large-text:basis-[calc(100%-(--spacing(10)))]">
        <span className="truncate font-semibold large-text:wrap-break-word large-text:whitespace-normal">
          {name}
        </span>
        {detail ? (
          <span className="truncate text-footnote text-muted-foreground">{detail}</span>
        ) : null}
      </span>
    )
  const keep = () => {
    if (text.trim() !== name) onRename(text)
    onDone()
  }
  return (
    <Input
      autoFocus
      aria-label={t('instruments.name')}
      value={text}
      onChange={(event) => setText(event.target.value)}
      onBlur={keep}
      onKeyDown={(event) => {
        if (event.key === 'Enter') keep()
        if (event.key === 'Escape') onDone()
      }}
      className="h-10 min-w-0 flex-1"
    />
  )
}

function RowCard({
  row,
  renaming,
  onRename,
  onDone,
}: {
  row: StaffRow
  renaming: boolean
  onRename: () => void
  onDone: () => void
}) {
  const { t } = useTranslation('editor')
  const laptop = useMediaQuery(LAPTOP)
  const Glyph = GLYPHS[row.glyph]
  const solo = t('instruments.solo', { staff: row.name })
  const show = t(row.shown ? 'instruments.hide' : 'instruments.show', { staff: row.name })
  const more = t('instruments.more', { staff: row.name })
  const size = laptop ? 'size-10' : 'size-11'
  return (
    <>
      <div
        className={cn(
          'flex min-h-12 min-w-0 flex-1 items-center gap-2 rounded-control bg-muted py-1 large-text:flex-wrap large-text:justify-end large-text:gap-y-0',
          laptop ? 'ps-3 pe-1 text-subhead' : 'ps-4 pe-1.5 text-base',
        )}
      >
        <Glyph aria-hidden className="size-5.5 shrink-0 text-foreground" />
        <RowName
          key={renaming ? 'renaming' : 'name'}
          name={row.name}
          detail={row.detail}
          renaming={renaming}
          onRename={row.onRename}
          onDone={onDone}
        />
        <button
          type="button"
          aria-label={solo}
          title={solo}
          aria-pressed={row.solo}
          onClick={row.onSolo}
          className={cn(
            ROUND,
            size,
            row.solo
              ? 'bg-foreground text-background'
              : 'text-foreground hover:bg-foreground/[0.06]',
          )}
        >
          <SoloIcon aria-hidden className="size-6" strokeWidth={1.6} />
        </button>
        <button
          type="button"
          aria-label={show}
          title={show}
          aria-pressed={row.shown}
          onClick={() => row.onShow(!row.shown)}
          className={cn(
            ROUND,
            size,
            'hover:bg-foreground/[0.06]',
            row.shown ? 'text-foreground' : 'text-muted-foreground',
          )}
        >
          {row.shown ? (
            <Eye aria-hidden className="size-5.5" strokeWidth={2} />
          ) : (
            <EyeOff aria-hidden className="size-5.5" strokeWidth={2} />
          )}
        </button>
      </div>
      <ActionMenu
        label={more}
        button={
          <button
            type="button"
            aria-label={more}
            title={more}
            className={cn(ROUND, 'size-11 text-foreground hover:bg-muted')}
          >
            <Ellipsis aria-hidden className="size-6" />
          </button>
        }
        align="end"
        actions={[
          ...(row.onRename
            ? [
                {
                  key: 'rename',
                  label: t('instruments.rename'),
                  icon: PencilLine,
                  onSelect: onRename,
                },
              ]
            : []),
          ...row.actions,
        ]}
      />
    </>
  )
}

function SortableRow({
  row,
  alone,
  children,
}: {
  row: StaffRow
  alone: boolean
  children: ReactNode
}) {
  const { t } = useTranslation('editor')
  const { setNodeRef, attributes, listeners, style, isDragging } = useSortableItem({
    id: row.key,
  })
  return (
    <li
      ref={setNodeRef}
      style={style}
      className={cn(
        'flex items-center gap-1',
        row.group !== undefined && BRACKETED,
        isDragging && 'relative z-10',
      )}
    >
      {alone ? null : (
        <DragHandle
          label={t('instruments.move', { staff: row.name })}
          className="h-12 w-5 rounded-control hover:bg-transparent"
          {...attributes}
          {...listeners}
        />
      )}
      {children}
    </li>
  )
}

function GroupHead({ group }: { group: StaffGroupHead }) {
  const { t } = useTranslation('editor')
  const more = t('instruments.groupMore', { group: group.name })
  return (
    <li className="flex min-h-11 items-center gap-2 ps-6">
      <span className="min-w-0 flex-1 truncate text-footnote font-semibold text-muted-foreground">
        {group.name}
      </span>
      <ActionMenu
        label={more}
        button={
          <button
            type="button"
            aria-label={more}
            title={more}
            className={cn(ROUND, 'size-11 text-foreground hover:bg-muted')}
          >
            <Ellipsis aria-hidden className="size-6" />
          </button>
        }
        align="end"
        actions={group.actions}
      />
    </li>
  )
}

export function StaffList({
  label,
  rows,
  groups = [],
  onMove,
  onNew,
}: {
  label: string
  rows: readonly StaffRow[]
  groups?: readonly StaffGroupHead[]
  onMove: (order: string[]) => void
  onNew?: (() => void) | undefined
}) {
  const { t } = useTranslation('editor')
  const laptop = useMediaQuery(LAPTOP)
  const [renaming, setRenaming] = useState<string | null>(null)
  const movable = rows.filter((row) => row.movable)
  const fixed = rows.filter((row) => !row.movable)
  const alone = movable.length < 2
  const sortable = useSortableList({
    ids: movable.map((row) => row.key),
    onDrop: (next) => onMove(next),
  })
  const byKey = new Map(rows.map((row) => [row.key, row]))
  const words = useDragWords((id) => {
    const row = byKey.get(id)
    return row ? { name: row.name, ...placeIn(sortable.items, id) } : undefined
  })
  const card = (row: StaffRow) => (
    <RowCard
      row={row}
      renaming={renaming === row.key}
      onRename={() => setRenaming(row.key)}
      onDone={() => setRenaming(null)}
    />
  )
  return (
    <div className="flex flex-col gap-4">
      <DndContext {...sortable.dnd} accessibility={words} modifiers={[restrictToVerticalAxis]}>
        <SortableContext items={[...sortable.items]} strategy={verticalListSortingStrategy}>
          <ul aria-label={label} className="flex flex-col gap-2">
            {sortable.items.map((key, at) => {
              const row = byKey.get(key)
              if (!row) return null
              const before = byKey.get(sortable.items[at - 1] ?? '')
              const head =
                row.group !== undefined && before?.group !== row.group
                  ? groups.find((group) => group.key === row.group)
                  : undefined
              return (
                <Fragment key={key}>
                  {head ? <GroupHead group={head} /> : null}
                  <SortableRow row={row} alone={alone}>
                    {card(row)}
                  </SortableRow>
                </Fragment>
              )
            })}
            {fixed.map((row, at) => {
              const before = at === 0 ? byKey.get(sortable.items.at(-1) ?? '') : fixed[at - 1]
              const head =
                row.group !== undefined && before?.group !== row.group
                  ? groups.find((group) => group.key === row.group)
                  : undefined
              return (
                <Fragment key={row.key}>
                  {head ? <GroupHead group={head} /> : null}
                  <li
                    className={cn('flex items-center gap-1', row.group !== undefined && BRACKETED)}
                  >
                    {alone ? null : <span aria-hidden className="w-5 shrink-0" />}
                    {card(row)}
                  </li>
                </Fragment>
              )
            })}
          </ul>
        </SortableContext>
      </DndContext>
      {onNew ? (
        <button
          type="button"
          onClick={onNew}
          className={cn(
            'flex h-11 cursor-pointer items-center gap-2 self-start rounded-control px-3.5 font-semibold text-foreground transition-colors hover:bg-muted',
            laptop ? 'text-subhead' : 'text-base',
            alone ? null : 'ms-6',
          )}
        >
          <Plus aria-hidden className="size-5" strokeWidth={2} />
          {t('instruments.new')}
        </button>
      ) : null}
    </div>
  )
}
