import { DndContext } from '@dnd-kit/core'
import { restrictToVerticalAxis } from '@dnd-kit/modifiers'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { Minus, Plus } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import {
  barAvailable,
  barCanShrink,
  barHasRoom,
  type BarAct,
  type BarSurface,
} from '@/entities/settings'
import { cn, useSortableList, useSortableItem } from '@/shared/lib'
import { BAR_ICONS } from '../model/bar-icons'
import { RowButton, DragHandle, SettingsGroup, placeIn, useDragWords } from '@/shared/ui'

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

function ActFace({ act, label, muted = false }: { act: BarAct; label: string; muted?: boolean }) {
  const Icon = BAR_ICONS[act]
  return (
    <>
      <span
        aria-hidden
        className={cn(
          'grid size-9 flex-none place-items-center rounded-thumb bg-muted',
          muted && 'opacity-50',
        )}
      >
        <Icon className="size-5" />
      </span>
      <span className={cn('min-w-0 flex-1 truncate', muted && 'text-muted-foreground')}>
        {label}
      </span>
    </>
  )
}

function OnRow({
  act,
  label,
  canRemove,
  onRemove,
}: {
  act: BarAct
  label: string
  canRemove: boolean
  onRemove: () => void
}) {
  const { t } = useTranslation('settings')
  const { setNodeRef, attributes, listeners, style, isDragging } = useSortableItem({
    id: act,
  })
  return (
    <li
      ref={setNodeRef}
      style={style}
      className={cn(
        'relative flex min-h-13 items-center gap-2 bg-card py-1 ps-2 pe-1 not-last:border-b not-last:border-hairline',
        isDragging && 'z-10 shadow-md',
      )}
    >
      <EditMark
        kind="remove"
        label={t('bars.remove', { act: label })}
        title={canRemove ? undefined : t('bars.keepOne')}
        disabled={!canRemove}
        onClick={onRemove}
      />
      <ActFace act={act} label={label} />
      <DragHandle label={t('bars.move', { act: label })} {...attributes} {...listeners} />
    </li>
  )
}

export function BarEditor({
  surface,
  bar,
  label,
  onChange,
}: {
  surface: BarSurface
  bar: readonly BarAct[]
  label: string
  onChange: (acts: readonly BarAct[] | null) => void
}) {
  const { t } = useTranslation('settings')
  const sortable = useSortableList<BarAct>({ ids: bar, onDrop: (next) => onChange(next) })
  const available = barAvailable(surface, bar)
  const room = barHasRoom(surface, bar)
  const name = (act: BarAct) => t(`bars.act.${act}`)
  const words = useDragWords((id) => {
    const act = sortable.items.find((each) => each === id)
    return act ? { name: name(act), ...placeIn(sortable.items, act) } : undefined
  })
  return (
    <div data-setting={`bars.${surface}`} className="flex flex-col gap-4">
      <DndContext {...sortable.dnd} accessibility={words} modifiers={[restrictToVerticalAxis]}>
        <SortableContext items={[...sortable.items]} strategy={verticalListSortingStrategy}>
          <ul
            aria-label={label}
            data-slot="settings-card"
            className="card overflow-hidden has-focus-visible:overflow-visible"
          >
            {sortable.items.map((act) => (
              <OnRow
                key={act}
                act={act}
                label={name(act)}
                canRemove={barCanShrink(surface, bar)}
                onRemove={() => onChange(bar.filter((each) => each !== act))}
              />
            ))}
            {sortable.items.length === 0 ? (
              <li className="px-4 py-3 text-muted-foreground">{t('bars.none')}</li>
            ) : null}
          </ul>
        </SortableContext>
      </DndContext>
      {available.length > 0 ? (
        <section data-slot="settings-group" className="flex flex-col gap-2">
          <h2 data-slot="settings-heading" className="caps px-4">
            {t('bars.available')}
          </h2>
          {room ? null : (
            <p data-slot="settings-foot" className="px-4 text-sm text-pretty text-muted-foreground">
              {t('bars.full')}
            </p>
          )}
          <ul
            aria-label={t('bars.available')}
            data-slot="settings-card"
            className="card overflow-hidden has-focus-visible:overflow-visible"
          >
            {available.map((act) => (
              <li
                key={act}
                className="flex min-h-13 items-center gap-2 py-1 ps-2 pe-4 not-last:border-b not-last:border-hairline"
              >
                <EditMark
                  kind="add"
                  label={t('bars.add', { act: name(act) })}
                  disabled={!room}
                  onClick={() => onChange([...bar, act])}
                />
                <ActFace act={act} label={name(act)} muted={!room} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      <SettingsGroup flush>
        <RowButton tone="link" title={t('bars.reset')} onClick={() => onChange(null)} />
      </SettingsGroup>
    </div>
  )
}

const LOSSES: ReadonlySet<BarAct> = new Set(['archive', 'delete'])

export function BarPreview({ bar }: { bar: readonly BarAct[] }) {
  const { t } = useTranslation('settings')
  return (
    <div role="img" aria-label={t('bars.previewToolbar')} className="flex py-2">
      <div className="flex h-17 min-w-0 flex-1 items-center gap-1 rounded-pill bg-card px-2 layer-shadow">
        <span className="px-3 text-subhead font-bold whitespace-nowrap">
          {t('bars.previewSelected')}
        </span>
        {bar.map((act) => {
          const Icon = BAR_ICONS[act]
          return (
            <span
              key={act}
              className={cn(
                'flex h-13 min-w-0 flex-1 flex-col items-center justify-center gap-0.5',
                LOSSES.has(act) && 'text-destructive',
              )}
            >
              <Icon aria-hidden className="size-5" />
              <span className="text-xs font-semibold whitespace-nowrap">
                {t(`bars.act.${act}`)}
              </span>
            </span>
          )
        })}
      </div>
    </div>
  )
}
