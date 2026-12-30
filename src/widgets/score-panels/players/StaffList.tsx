import { DndContext } from '@dnd-kit/core'
import { restrictToVerticalAxis } from '@dnd-kit/modifiers'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { Eye, EyeOff, Mic, Music, PencilLine, Plus } from 'lucide-react'
import { Fragment, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { cn, useSortableItem } from '@piano/ui/lib'
import { useSortableList } from '@/shared/lib'
import {
  ActionMenu,
  ButtonPlaceContext,
  Group,
  Row,
  KeysIcon,
  placeIn,
  useDragWords,
  type MenuAction,
  type MenuItem,
  Button,
  Field,
  SoloIcon,
} from '@piano/ui'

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

const BRACKETED = 'ms-3 ps-2 shadow-[inset_2px_0_0_var(--color-foreground)]'

const ROW = '@container/player flex min-h-13 items-stretch text-base lg:text-sm'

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
      <span className="flex min-w-0 flex-1 flex-col large-text:basis-[calc(100%-(--spacing(10)))] @max-[17rem]/player:basis-[calc(100%-(--spacing(10)))]">
        <span className="truncate font-medium large-text:wrap-break-word large-text:whitespace-normal">
          {name}
        </span>
        {detail ? <span className="truncate text-sm text-muted-foreground">{detail}</span> : null}
      </span>
    )
  const keep = () => {
    if (text.trim() !== name) onRename(text)
    onDone()
  }
  return (
    <Field
      autoFocus
      label={t('instruments.name')}
      labelHidden
      value={text}
      onChange={setText}
      onBlur={keep}
      onKeyDown={(event) => {
        if (event.key === 'Enter') keep()
        if (event.key === 'Escape') onDone()
      }}
      className="flex-1"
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
  const Glyph = GLYPHS[row.glyph]
  const solo = t('instruments.solo', { staff: row.name })
  const show = t(row.shown ? 'instruments.hide' : 'instruments.show', { staff: row.name })
  const more = t('instruments.more', { staff: row.name })
  return (
    <div className="flex min-w-0 flex-1 items-center gap-x-3 py-1 pe-1 large-text:flex-wrap large-text:justify-end large-text:gap-y-0 @max-[17rem]/player:flex-wrap @max-[17rem]/player:justify-end @max-[17rem]/player:gap-y-0 @max-[17rem]/player:pt-2">
      <Glyph aria-hidden className="size-5 shrink-0 text-foreground" />
      <RowName
        key={renaming ? 'renaming' : 'name'}
        name={row.name}
        detail={row.detail}
        renaming={renaming}
        onRename={row.onRename}
        onDone={onDone}
      />
      <span className="flex shrink-0">
        <ButtonPlaceContext value="row">
          <Button
            tone="ghost"
            label={solo}
            icon={SoloIcon}
            pressed={row.solo}
            onClick={row.onSolo}
          />
          <Button
            tone="ghost"
            label={show}
            icon={row.shown ? Eye : EyeOff}
            onClick={() => row.onShow(!row.shown)}
            className={cn(!row.shown && 'text-muted-foreground')}
          />
          <ActionMenu
            tone="ghost"
            label={more}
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
        </ButtonPlaceContext>
      </span>
    </div>
  )
}

function RowBody({
  grouped,
  alone,
  children,
}: {
  grouped: boolean
  alone: boolean
  children: ReactNode
}) {
  return (
    <div
      className={cn(
        'flex min-w-0 flex-1 items-stretch gap-1',
        grouped ? BRACKETED : alone ? 'ps-3' : 'ps-1',
      )}
    >
      {children}
    </div>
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
  const { grip, setNodeRef, style, isDragging } = useSortableItem({
    id: row.key,
  })
  return (
    <li
      ref={setNodeRef}
      style={style}
      className={cn(ROW, isDragging && 'relative z-raised rounded-control bg-card layer')}
    >
      <RowBody grouped={row.group !== undefined} alone={alone}>
        {alone ? null : (
          <Button
            label={t('instruments.move', { staff: row.name })}
            {...grip}
            className={cn(grip.className, 'h-auto w-6 shrink-0 rounded-control reacts-not')}
          />
        )}
        {children}
      </RowBody>
    </li>
  )
}

function GroupHead({ group }: { group: StaffGroupHead }) {
  const { t } = useTranslation('editor')
  const more = t('instruments.groupMore', { group: group.name })
  return (
    <li className="flex min-h-11 items-center gap-2 ps-3 pe-1">
      <span className="min-w-0 flex-1 truncate text-sm font-semibold text-muted-foreground">
        {group.name}
      </span>
      <ButtonPlaceContext value="row">
        <ActionMenu tone="ghost" label={more} actions={group.actions} />
      </ButtonPlaceContext>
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
  const [renaming, setRenaming] = useState<string | null>(null)
  const movable = rows.filter((row) => row.movable)
  const fixed = rows.filter((row) => !row.movable)
  const alone = movable.length < 2
  const sortable = useSortableList({
    ids: movable.map((row) => row.key),
    onDrop: (next) => {
      onMove(next)
      return false
    },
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
    <DndContext {...sortable.dnd} accessibility={words} modifiers={[restrictToVerticalAxis]}>
      <SortableContext items={[...sortable.items]} strategy={verticalListSortingStrategy}>
        <Group list label={label}>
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
                <li className={ROW}>
                  <RowBody grouped={row.group !== undefined} alone={alone}>
                    {alone ? null : <span aria-hidden className="w-6 shrink-0" />}
                    {card(row)}
                  </RowBody>
                </li>
              </Fragment>
            )
          })}
          {onNew ? (
            <li>
              <Row
                lead={<Plus aria-hidden className="size-4" />}
                title={t('instruments.new')}
                onClick={onNew}
              />
            </li>
          ) : null}
        </Group>
      </SortableContext>
    </DndContext>
  )
}
