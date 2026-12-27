import { DndContext } from '@dnd-kit/core'
import { restrictToVerticalAxis } from '@dnd-kit/modifiers'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { Minus, Plus } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import {
  barAvailable,
  barCanShrink,
  barHasRoom,
  type BarAction,
  type BarSurface,
} from '@/entities/settings'
import { cn, useSortableList, useSortableItem } from '@/shared/lib'
import { BAR_ICONS } from '../model/bar-icons'
import { DragHandle, Group, placeIn, Row, useDragWords } from '@/shared/ui'

function EditMark({
  kind,
  label,
  disabled,
  title,
  onClick,
}: {
  kind: 'remove' | 'add'
  label: string
  disabled: boolean
  title?: string | undefined
  onClick: () => void
}) {
  const Icon = kind === 'remove' ? Minus : Plus
  return (
    <button
      type="button"
      aria-label={label}
      title={title}
      disabled={disabled}
      onClick={onClick}
      className="grid size-11 flex-none place-items-center disabled:opacity-50"
    >
      <span
        aria-hidden
        className={cn(
          'grid size-5.5 place-items-center rounded-pill text-white',
          kind === 'remove' ? 'bg-destructive' : 'bg-paint-full-grass',
        )}
      >
        <Icon className="size-3.5" strokeWidth={3} />
      </span>
    </button>
  )
}

function ActionFace({
  action,
  label,
  muted = false,
}: {
  action: BarAction
  label: string
  muted?: boolean
}) {
  const Icon = BAR_ICONS[action]
  return (
    <>
      <span
        aria-hidden
        className={cn(
          'grid size-9 flex-none place-items-center rounded-thumb bg-muted large-text:hidden',
          muted && 'opacity-50',
        )}
      >
        <Icon className="size-5" />
      </span>
      <span
        className={cn(
          'min-w-0 flex-1 truncate large-text:text-[6vw] large-text:wrap-break-word large-text:whitespace-normal hyphens-long-words',
          muted && 'text-muted-foreground',
        )}
      >
        {label}
      </span>
    </>
  )
}

function OnRow({
  action,
  label,
  canRemove,
  onRemove,
}: {
  action: BarAction
  label: string
  canRemove: boolean
  onRemove: () => void
}) {
  const { t } = useTranslation('settings')
  const { setNodeRef, attributes, listeners, style, isDragging } = useSortableItem({
    id: action,
  })
  return (
    <li
      ref={setNodeRef}
      style={style}
      className={cn(
        'relative flex min-h-13 items-center gap-2 bg-card py-1 ps-2 pe-1 not-last:border-b not-last:border-hairline',
        isDragging && 'z-10 elevation-float',
      )}
    >
      <EditMark
        kind="remove"
        label={t('bars.remove', { action: label })}
        title={canRemove ? undefined : t('bars.keepOne')}
        disabled={!canRemove}
        onClick={onRemove}
      />
      <ActionFace action={action} label={label} />
      <DragHandle label={t('bars.move', { action: label })} {...attributes} {...listeners} />
    </li>
  )
}

export function BarEditor({
  surface,
  bar,
  title,
  onChange,
}: {
  surface: BarSurface
  bar: readonly BarAction[]
  title: string
  onChange: (actions: readonly BarAction[] | null) => void
}) {
  const { t } = useTranslation('settings')
  const sortable = useSortableList<BarAction>({ ids: bar, onDrop: (next) => onChange(next) })
  const available = barAvailable(surface, bar)
  const room = barHasRoom(surface, bar)
  const name = (action: BarAction) => t(`bars.action.${action}`)
  const words = useDragWords((id) => {
    const action = sortable.items.find((each) => each === id)
    return action ? { name: name(action), ...placeIn(sortable.items, action) } : undefined
  })
  return (
    <div data-setting={`bars.${surface}`} className="flex flex-col gap-4">
      <section data-slot="group" className="flex flex-col gap-2">
        <h2 data-slot="group-heading" className="caps px-4">
          {title}
        </h2>
        <DndContext {...sortable.dnd} accessibility={words} modifiers={[restrictToVerticalAxis]}>
          <SortableContext items={[...sortable.items]} strategy={verticalListSortingStrategy}>
            <ul
              aria-label={title}
              data-slot="group-body"
              className="card overflow-hidden has-focus-visible:overflow-visible"
            >
              {sortable.items.map((action) => (
                <OnRow
                  key={action}
                  action={action}
                  label={name(action)}
                  canRemove={barCanShrink(surface, bar)}
                  onRemove={() => onChange(bar.filter((each) => each !== action))}
                />
              ))}
              {sortable.items.length === 0 ? (
                <li className="px-4 py-3 text-muted-foreground">{t('bars.none')}</li>
              ) : null}
            </ul>
          </SortableContext>
        </DndContext>
      </section>
      {available.length > 0 ? (
        <section data-slot="group" className="flex flex-col gap-2">
          <h2 data-slot="group-heading" className="caps px-4">
            {t('bars.available')}
          </h2>
          {room ? null : (
            <p data-slot="group-foot" className="px-4 text-sm text-pretty text-muted-foreground">
              {t('bars.full')}
            </p>
          )}
          <ul
            aria-label={t('bars.available')}
            data-slot="group-body"
            className="card overflow-hidden has-focus-visible:overflow-visible"
          >
            {available.map((action) => (
              <li
                key={action}
                className="flex min-h-13 items-center gap-2 py-1 ps-2 pe-4 not-last:border-b not-last:border-hairline"
              >
                <EditMark
                  kind="add"
                  label={t('bars.add', { action: name(action) })}
                  disabled={!room}
                  onClick={() => onChange([...bar, action])}
                />
                <ActionFace action={action} label={name(action)} muted={!room} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      <Group>
        <Row tone="link" title={t('bars.reset')} onClick={() => onChange(null)} />
      </Group>
    </div>
  )
}

const LOSSES: ReadonlySet<BarAction> = new Set(['archive', 'delete'])

export function BarPreview({ bar }: { bar: readonly BarAction[] }) {
  const { t } = useTranslation('settings')
  return (
    <div role="img" aria-label={t('bars.previewToolbar')} className="flex py-2">
      <div className="flex h-17 min-w-0 flex-1 items-center gap-1 rounded-pill bg-card px-2 layer-shadow">
        <span className="ps-3 pe-2 text-subhead font-bold whitespace-nowrap large-text:hidden">
          {t('bars.previewSelected')}
        </span>
        {bar.map((action) => {
          const Icon = BAR_ICONS[action]
          return (
            <span
              key={action}
              className={cn(
                'flex h-13 min-w-0 flex-auto flex-col items-center justify-center gap-0.5',
                LOSSES.has(action) && 'text-destructive',
              )}
            >
              <Icon aria-hidden className="size-5" />
              <span className="text-xs large-text:text-[3vw] font-semibold whitespace-nowrap">
                {t(`bars.action.${action}`)}
              </span>
            </span>
          )
        })}
      </div>
    </div>
  )
}
