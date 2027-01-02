import { useLayoutEffect, useRef, type MouseEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { closestCenter, DndContext, type DragEndEvent } from '@dnd-kit/core'
import { restrictToHorizontalAxis } from '@dnd-kit/modifiers'
import { horizontalListSortingStrategy, SortableContext, useSortable } from '@dnd-kit/sortable'
import { AppWindow, ArrowLeft, ArrowRight, Columns2, Plus, X } from 'lucide-react'
import {
  movedTab,
  openTabs,
  shownAfterClosing,
  useLayoutNames,
  useViewGroups,
  viewRefs,
  type LaidOut,
  type LayoutRef,
  type VoicesShown,
} from '@/entities/piece'
import { cn, elementIn, LAPTOP, useDragSensors, useMediaQuery, useShortcuts } from '@piano/ui/lib'
import { ActionMenu, Button, type MenuItem } from '@piano/ui'

export interface KeptTabs {
  readonly saved: readonly string[]
  readonly onChange: (open: readonly LayoutRef[], shown: LayoutRef) => void
}

function addressOf(ref: LayoutRef): string {
  const address = new URL(window.location.href)
  if (ref === 'score') address.searchParams.delete('layout')
  else address.searchParams.set('layout', ref)
  return `${address.pathname}${address.search}`
}

const opensElsewhere = (event: MouseEvent) =>
  event.metaKey || event.ctrlKey || event.shiftKey || event.altKey

function dropWithoutFollowingTheLink() {
  const dropped = new AbortController()
  window.addEventListener('click', (event) => event.preventDefault(), {
    capture: true,
    signal: dropped.signal,
  })
  for (const release of ['pointerup', 'pointercancel'])
    window.addEventListener(release, () => setTimeout(() => dropped.abort()), {
      capture: true,
      signal: dropped.signal,
    })
}

function Tab({
  layout,
  name,
  shown,
  onShow,
  onClose,
}: {
  layout: LayoutRef
  name: string
  shown: boolean
  onShow: () => void
  onClose: (() => void) | undefined
}) {
  const { t } = useTranslation('player')
  const { setNodeRef, listeners, transform, transition, isDragging } = useSortable({ id: layout })
  return (
    <li
      ref={setNodeRef}
      style={{ translate: transform ? `${transform.x}px 0` : undefined, transition }}
      className={cn(
        'group/tab relative flex shrink-0 items-center rounded-t-control',
        shown ? 'bg-card' : 'reacts',
        isDragging && 'z-raised bg-card layer',
      )}
      {...listeners}
    >
      <a
        href={addressOf(layout)}
        draggable={false}
        aria-current={shown ? 'page' : undefined}
        onClick={(event) => {
          if (opensElsewhere(event)) return
          event.preventDefault()
          onShow()
        }}
        className={cn(
          'flex h-11 items-center rounded-t-control ps-4 text-sm font-medium whitespace-nowrap focus-visible:-outline-offset-3 pointer-fine:lg:h-10',
          onClose ? 'pe-1' : 'pe-4',
          shown ? 'text-foreground' : 'text-muted-foreground group-hover/tab:text-foreground',
        )}
      >
        {name}
      </a>
      {onClose ? (
        <Button
          tone="ghost"
          label={t('parts.close', { layout: name })}
          icon={X}
          onClick={onClose}
          className={cn(
            'size-11 rounded-inner lg:me-1 lg:size-7 [&_svg]:size-4',
            !shown &&
              'max-lg:hidden pointer-coarse:hidden lg:opacity-0 lg:group-hover/tab:opacity-100 lg:focus-visible:opacity-100',
          )}
        />
      ) : null}
    </li>
  )
}

export function LayoutTabs({
  music,
  voices,
  shown,
  tabs,
  roomBeside,
  beside,
  onBeside,
  onNew,
}: {
  music: LaidOut
  voices: VoicesShown | undefined
  shown: LayoutRef
  tabs: KeptTabs
  roomBeside: boolean
  beside: LayoutRef | undefined
  onBeside: (ref: LayoutRef | undefined) => void
  onNew?: (() => void) | undefined
}) {
  const { t } = useTranslation('player')
  const nameOf = useLayoutNames(music)
  const list = useRef<HTMLUListElement>(null)
  const refs = viewRefs(music, voices)
  const groups = useViewGroups(music, voices)
  const laptop = useMediaQuery(LAPTOP)
  const sensors = useDragSensors({ byKeyboard: false })
  const open = openTabs(tabs.saved, refs, shown)
  const at = open.indexOf(shown)
  const show = (ref: LayoutRef) => tabs.onChange(open, ref)
  const close = (ref: LayoutRef) =>
    tabs.onChange(
      open.filter((each) => each !== ref),
      shownAfterClosing(open, ref, shown),
    )
  const alone = open.length < 2
  const toOpen: MenuItem[] = [
    ...groups.flatMap((group) =>
      group.options
        .filter(({ value }) => !open.includes(value))
        .map(({ value, label }) => ({
          key: value,
          label,
          heading: group.label,
          onSelect: () => tabs.onChange([...open, value], value),
        })),
    ),
    ...(onNew ? [{ key: 'new', label: t('parts.new'), icon: Plus, onSelect: onNew }] : []),
  ]
  const forShown: MenuItem[] = [
    {
      key: 'beside',
      label: t('parts.beside'),
      icon: Columns2,
      ...(roomBeside
        ? {
            items: refs
              .filter((ref) => ref !== shown)
              .map((ref) => ({
                key: ref,
                label: nameOf(ref),
                chosen: ref === beside,
                onSelect: () => onBeside(ref === beside ? undefined : ref),
              })),
          }
        : { unavailable: t('parts.noRoomBeside'), onSelect: () => onBeside(undefined) }),
    },
    {
      key: 'window',
      label: t('parts.newWindow'),
      icon: AppWindow,
      onSelect: () => window.open(addressOf(shown), '_blank', 'popup,noopener'),
    },
    {
      key: 'left',
      label: t('parts.moveLeft'),
      icon: ArrowLeft,
      group: 'place',
      hidden: at === 0,
      onSelect: () => tabs.onChange(movedTab(open, shown, at - 1), shown),
    },
    {
      key: 'right',
      label: t('parts.moveRight'),
      icon: ArrowRight,
      group: 'place',
      hidden: at === open.length - 1,
      onSelect: () => tabs.onChange(movedTab(open, shown, at + 1), shown),
    },
    {
      key: 'others',
      label: t('parts.closeOthers'),
      icon: X,
      group: 'close',
      hidden: alone,
      onSelect: () => tabs.onChange([shown], shown),
    },
  ]
  const step = (by: 1 | -1) => {
    const next = open[(at + by + open.length) % open.length]
    if (next) show(next)
  }
  useShortcuts(t('parts.layouts'), [
    { label: t('parts.previous'), combo: { code: 'BracketLeft', alt: true }, run: () => step(-1) },
    { label: t('parts.next'), combo: { code: 'BracketRight', alt: true }, run: () => step(1) },
  ])
  useLayoutEffect(() => {
    const row = list.current
    const tab = elementIn(row, '[aria-current]', HTMLElement)?.parentElement
    if (!row || !tab) return
    const centre = () => {
      const centred = tab.offsetLeft + (tab.offsetWidth - row.clientWidth) / 2
      row.scrollTo({ left: Math.min(centred, tab.offsetLeft), behavior: 'instant' })
    }
    centre()
    const resized = new ResizeObserver(centre)
    resized.observe(row)
    return () => resized.disconnect()
  }, [shown])
  const drop = ({ active, over }: DragEndEvent) => {
    const moved = open.find((ref) => ref === active.id)
    const place = open.findIndex((ref) => ref === over?.id)
    if (moved && place >= 0) tabs.onChange(movedTab(open, moved, place), shown)
  }
  return (
    <nav aria-label={t('parts.layouts')} className="flex shrink-0 items-center bg-muted px-1">
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        modifiers={[restrictToHorizontalAxis]}
        onDragStart={dropWithoutFollowingTheLink}
        onDragEnd={drop}
      >
        <SortableContext items={[...open]} strategy={horizontalListSortingStrategy}>
          <ul
            ref={list}
            className="relative flex min-w-0 scroll-edges-x overflow-x-auto overscroll-x-contain pt-1 scrollbar-none"
          >
            {open.map((ref) => (
              <Tab
                key={ref}
                layout={ref}
                name={nameOf(ref)}
                shown={ref === shown}
                onShow={() => show(ref)}
                onClose={alone ? undefined : () => close(ref)}
              />
            ))}
          </ul>
        </SortableContext>
      </DndContext>
      {alone ? (
        <ActionMenu
          align="start"
          button={
            <Button tone="ghost" icon={Plus}>
              <span className="narrow-phone:sr-only large-text:sr-only">{t('parts.open')}</span>
            </Button>
          }
          label={t('parts.open')}
          actions={toOpen}
        />
      ) : (
        <ActionMenu
          align="start"
          tone="ghost"
          icon={Plus}
          label={t('parts.open')}
          actions={toOpen}
        />
      )}
      {laptop ? (
        <ActionMenu tone="ghost" label={t('parts.more')} actions={forShown} className="ms-auto" />
      ) : null}
    </nav>
  )
}
