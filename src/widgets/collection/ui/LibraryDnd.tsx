import {
  closestCenter,
  DndContext,
  DragOverlay,
  pointerWithin,
  rectIntersection,
  type Announcements,
  type CollisionDetection,
  type DragCancelEvent,
  type DragEndEvent,
  type DragStartEvent,
  type UniqueIdentifier,
} from '@dnd-kit/core'
import { useCallback, useMemo, useRef, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { DROP_ANIMATION } from '@/shared/lib'
import { REDUCED_MOTION, useDragSensors, useMediaQuery } from '@piano/ui/lib'
import {
  CARRY,
  DndContextOf,
  INTO,
  ZONE,
  type CarryTarget,
  type SortedList,
} from '../model/library-dnd'

export function LibraryDnd({
  carried,
  nameOf,
  targetName,
  inHand,
  onCarry,
  accepts = () => true,
  children,
}: {
  carried: (key: string) => readonly string[]
  nameOf: (key: string) => string
  targetName: (target: CarryTarget) => string
  inHand: (keys: readonly string[]) => ReactNode
  onCarry: (keys: readonly string[], target: CarryTarget) => void
  accepts?: (keys: readonly string[], target: CarryTarget) => boolean
  children: ReactNode
}) {
  const { t } = useTranslation('songs')
  const { t: tc } = useTranslation('common')
  const reduced = useMediaQuery(REDUCED_MOTION)
  const lists = useRef(new Map<string, () => SortedList>())
  const lands = useCallback(
    (active: unknown, over: unknown) =>
      [...lists.current.values()].some(
        (list) => list().owns(String(active)) && list().owns(String(over)),
      ),
    [],
  )
  const sensors = useDragSensors({ lands })
  const [carrying, setCarrying] = useState<readonly string[] | null>(null)
  const [sorted, setSorted] = useState<ReactNode>(null)
  const [lastCarried, setLastCarried] = useState(false)

  const join = useCallback((key: string, list: () => SortedList) => {
    lists.current.set(key, list)
    return () => void lists.current.delete(key)
  }, [])
  const listOf = (id: string) => [...lists.current.values()].find((list) => list().owns(id))?.()
  const every = () => [...lists.current.values()].map((list) => list())

  const targetOf = (id: UniqueIdentifier | undefined): CarryTarget | null => {
    const text = id === undefined ? '' : String(id)
    if (text.startsWith(INTO)) return { into: text.slice(INTO.length) }
    if (text.startsWith(ZONE)) return { zone: text.slice(ZONE.length) }
    return null
  }

  const collision: CollisionDetection = (args) => {
    const active = String(args.active.id)
    if (active.startsWith(CARRY)) {
      const keys = carried(active.slice(CARRY.length))
      const targets = args.droppableContainers.filter((each) => {
        const target = targetOf(each.id)
        return target !== null && accepts(keys, target)
      })
      const scoped = { ...args, droppableContainers: targets }
      return args.pointerCoordinates ? pointerWithin(scoped) : rectIntersection(scoped)
    }
    const list = listOf(active)
    return closestCenter({
      ...args,
      droppableContainers: args.droppableContainers.filter((each) =>
        list ? list.owns(String(each.id)) : false,
      ),
    })
  }

  const finish = () => {
    setCarrying(null)
    setSorted(null)
  }
  const onDragStart = (event: DragStartEvent) => {
    const active = String(event.active.id)
    setLastCarried(active.startsWith(CARRY))
    if (active.startsWith(CARRY)) return setCarrying(carried(active.slice(CARRY.length)))
    setSorted(listOf(active)?.inHand(active) ?? null)
    for (const list of every()) list.onDragStart(event)
  }
  const onDragEnd = (event: DragEndEvent) => {
    const active = String(event.active.id)
    const keys = carrying
    finish()
    if (active.startsWith(CARRY)) {
      const target = targetOf(event.over?.id)
      if (keys && target) onCarry(keys, target)
      return
    }
    for (const list of every()) list.onDragEnd(event)
  }
  const onDragCancel = (event: DragCancelEvent) => {
    finish()
    for (const list of every()) list.onDragCancel(event)
  }

  const carriedName = (keys: readonly string[]) => {
    const [only] = keys
    return keys.length === 1 && only ? nameOf(only) : t('select.count', { count: keys.length })
  }
  const announcements: Announcements = {
    onDragStart: ({ active }) => {
      const id = String(active.id)
      if (id.startsWith(CARRY))
        return tc('drag.picked', { name: carriedName(carried(id.slice(CARRY.length))) })
      const list = listOf(id)
      return list ? tc('drag.picked', { name: list.name(id) }) : undefined
    },
    onDragOver: ({ active, over }) => {
      const id = String(active.id)
      if (id.startsWith(CARRY)) {
        const target = targetOf(over?.id)
        return target ? t('drag.overTarget', { target: targetName(target) }) : undefined
      }
      const list = listOf(id)
      return list && over
        ? tc('drag.over', { name: list.name(id), ...list.at(String(over.id)) })
        : undefined
    },
    onDragEnd: ({ active, over }) => {
      const id = String(active.id)
      if (id.startsWith(CARRY)) {
        const target = targetOf(over?.id)
        const name = carriedName(carried(id.slice(CARRY.length)))
        return target
          ? t('drag.droppedOn', { name, target: targetName(target) })
          : tc('drag.cancelled', { name })
      }
      const list = listOf(id)
      if (!list) return undefined
      return over
        ? tc('drag.dropped', { name: list.name(id), ...list.at(String(over.id)) })
        : tc('drag.cancelled', { name: list.name(id) })
    },
    onDragCancel: ({ active }) => {
      const id = String(active.id)
      const name = id.startsWith(CARRY)
        ? carriedName(carried(id.slice(CARRY.length)))
        : (listOf(id)?.name(id) ?? '')
      return tc('drag.cancelled', { name })
    },
  }

  const carryingSet = useMemo(() => (carrying ? new Set(carrying) : null), [carrying])
  const value = useMemo(() => ({ join, carrying: carryingSet }), [join, carryingSet])
  const held = carrying ? inHand(carrying) : sorted
  return (
    <DndContextOf value={value}>
      <DndContext
        sensors={sensors}
        collisionDetection={collision}
        onDragStart={onDragStart}
        onDragEnd={onDragEnd}
        onDragCancel={onDragCancel}
        accessibility={{
          announcements,
          screenReaderInstructions: { draggable: tc('drag.instructions') },
        }}
      >
        {children}
        <DragOverlay dropAnimation={reduced || lastCarried ? null : DROP_ANIMATION}>
          {held}
        </DragOverlay>
      </DndContext>
    </DndContextOf>
  )
}
