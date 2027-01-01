import {
  closestCenter,
  DndContext,
  DragOverlay,
  pointerWithin,
  type CollisionDetection,
  type DragEndEvent,
} from '@dnd-kit/core'
import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { useDragWords } from '@piano/ui'
import { ChordSymbol } from '@piano/ui/music'
import { REDUCED_MOTION, useDragSensors, useLocale, useMediaQuery } from '@piano/ui/lib'
import { printedChord, type Chord } from '@piano/music'
import {
  insertChord,
  moveChordAcross,
  moveSection,
  sectionBars,
  sectionChords,
  sectionKindName,
} from '@piano/music/arrangement'
import { selectChordPlayer, useSettings } from '@/entities/settings'
import { DROP_ANIMATION } from '@/shared/lib'
import { chordAt } from '../model/chart-places'
import { dropMove, landsOn, readDragId } from '../model/sheet-dnd'
import type { ChordTrackInHand } from '../model/use-chord-track'
import { ChordFace } from './ChordTile'
import type { ChartEdits } from './use-chart-edits'

const lands = (active: unknown, over: unknown): boolean => {
  const from = readDragId(active)
  const to = readDragId(over)
  return from !== null && to !== null && landsOn(from, to)
}

const scopedCollision: CollisionDetection = (args) => {
  const scoped = {
    ...args,
    droppableContainers: args.droppableContainers.filter((container) =>
      lands(args.active.id, container.id),
    ),
  }
  const under = pointerWithin(scoped)
  return under.length > 0 ? under : closestCenter(scoped)
}

export function ChartDrag({
  hand,
  inSection,
  tiles,
  children,
}: {
  hand: ChordTrackInHand
  inSection: ChartEdits['inSection']
  tiles: readonly Chord[]
  children: ReactNode
}) {
  const { t } = useTranslation('practice')
  const locale = useLocale()
  const { names } = useSettings(selectChordPlayer)
  const reduced = useMediaQuery(REDUCED_MOTION)
  const sensors = useDragSensors({ lands })
  const [inHand, setInHand] = useState<string | null>(null)
  const [keyChord, setKeyChord] = useState<Chord | undefined>()
  const { shown } = hand
  const meter = shown.meter
  const sectionName = (index: number) => {
    const section = shown.sections[index]
    return section ? sectionKindName(section.kind, locale) : undefined
  }
  const words = useDragWords(
    (id, carried) => {
      const dragged = readDragId(id)
      if (!dragged) return undefined
      const sections = shown.sections.length
      if (dragged.kind === 'key') {
        const chord = keyChord ?? tiles[dragged.index]
        return chord ? { name: printedChord(chord) } : undefined
      }
      const name = sectionName(dragged.section)
      const section = shown.sections[dragged.section]
      if (!name || !section) return undefined
      if (dragged.kind === 'section') return { name, place: dragged.section + 1, count: sections }
      const count = sectionChords(section).length
      if (dragged.kind === 'chord') {
        const chord = chordAt(shown, dragged)
        return chord
          ? { name: printedChord(chord.chord), place: dragged.index + 1, count }
          : undefined
      }
      const from = readDragId(carried)
      const stays = from?.kind === 'chord' && from.section === dragged.section
      return { name, place: stays ? count : count + 1, count: stays ? count : count + 1 }
    },
    (active, over) => dropMove(active, over) !== null,
  )
  const onDrop = ({ active, over }: DragEndEvent) => {
    setInHand(null)
    const move = dropMove(active.id, over?.id)
    if (move?.kind === 'section') hand.edit((sheet) => moveSection(sheet, move.from, move.to))
    else if (move?.kind === 'chord')
      hand.editShown((sheet) => moveChordAcross(sheet, move.from, move.to))
    else if (move?.kind === 'key') {
      if (keyChord)
        inSection(move.to.section, (each) =>
          insertChord(each, Math.min(move.to.index, sectionChords(each).length), keyChord, meter),
        )
    }
  }
  const held = readDragId(inHand)
  const heldChord =
    held?.kind === 'chord'
      ? chordAt(shown, { section: held.section, index: held.index })
      : undefined
  const heldSection = held?.kind === 'section' ? shown.sections[held.section] : undefined
  const heldKey = held?.kind === 'key' ? keyChord : undefined

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={scopedCollision}
      accessibility={words}
      onDragStart={({ active }) => {
        const dragged = readDragId(active.id)
        setInHand(String(active.id))
        setKeyChord(dragged?.kind === 'key' ? tiles[dragged.index] : undefined)
      }}
      onDragEnd={onDrop}
      onDragCancel={() => setInHand(null)}
    >
      {children}
      <DragOverlay dropAnimation={reduced ? null : DROP_ANIMATION}>
        {heldKey ? (
          <div className="grid h-full place-items-center layer text-xl font-semibold">
            <ChordSymbol symbol={printedChord(heldKey)} />
          </div>
        ) : heldChord ? (
          <ChordFace chord={heldChord.chord} musicKey={shown.key} names={names} />
        ) : heldSection ? (
          <div className="flex min-h-14 items-center gap-3 layer px-4">
            <span className="font-semibold">{sectionKindName(heldSection.kind, locale)}</span>
            <span className="text-sm text-muted-foreground tabular-nums">
              {t('chordPlayer.bars', { count: sectionBars(heldSection, meter).length })}
            </span>
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  )
}
