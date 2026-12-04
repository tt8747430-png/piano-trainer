import { useDroppable } from '@dnd-kit/core'
import { SortableContext, useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { Plus, Trash2 } from 'lucide-react'
import { memo, useMemo, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import type { ProgressionNames } from '@/entities/settings'
import { cn, useMediaQuery } from '@/shared/lib'
import { DragHandle, standAt } from '@/shared/ui'
import {
  sectionBars,
  sectionChords,
  SECTION_REPEATS,
  type SheetMeter,
  type SheetSection as Section,
} from '@/shared/lib/arrangement'
import { beatsPerBar, type Key } from '@/shared/lib/music'
import { WIDER_THAN_PHONE } from '../model/lit-keys'
import type { SheetLayout } from '../model/sheet-columns'
import { chordDragId, endDragId, sectionDragId } from '../model/sheet-dnd'
import { ARROWS, ChordTile, revealChord, tileToward, type TileActs } from './ChordTile'

const STILL = () => null

const VARIATIONS = [1, 2, 3, 4] as const

const PILL =
  'relative flex h-9 min-w-0 shrink-0 items-center rounded-tile bg-muted px-3 text-subhead whitespace-nowrap tabular-nums transition-colors duration-150 ease-out before:absolute before:inset-x-0 before:-inset-y-1 before:content-[""] hover:brightness-95 focus-visible:outline-3 focus-visible:outline-ring'

export const SheetSection = memo(function SheetSection({
  section,
  index,
  musicKey,
  meter,
  names,
  lit,
  beat,
  selected,
  variations,
  layout,
  acts,
  onOpen,
  onChange,
  onDelete,
  tag,
  onTag,
}: {
  section: Section
  index: number
  musicKey: Key
  meter: SheetMeter
  names: ProgressionNames
  lit: number | null
  beat: number | null
  selected: number | null
  variations: number
  layout: SheetLayout
  acts: TileActs & { add(section: number, typed?: string): void }
  onOpen(index: number): void
  onChange(index: number, change: Partial<Pick<Section, 'repeats' | 'variation'>>): void
  onDelete(index: number): void
  tag: string | null
  onTag(index: number): void
}) {
  const { t } = useTranslation('practice')
  const name = t(`chordPlayer.sections.${section.kind}`)
  const bars = useMemo(() => sectionBars(section, meter), [section, meter])
  const perBar = beatsPerBar(meter)
  const wide = useMediaQuery(WIDER_THAN_PHONE)
  const chords = useMemo(() => sectionChords(section), [section])
  const list = useRef<HTMLOListElement>(null)
  const { columns, template } = layout
  const {
    attributes,
    listeners,
    setActivatorNodeRef,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: sectionDragId(index) })
  const { setNodeRef: endDrop, isOver: overEnd } = useDroppable({ id: endDragId(index) })
  const ids = useMemo(
    () => Array.from({ length: chords.length }, (_, at) => chordDragId(index, at)),
    [chords.length, index],
  )
  const addAndOpen = (typed?: string) => {
    const at = chords.length
    acts.add(index, typed)
    requestAnimationFrame(() => {
      const added = list.current?.querySelectorAll<HTMLElement>('[aria-roledescription]')
      const tile = added?.[added.length - 1]
      if (!tile) return
      standAt(tile)
      revealChord(tile)
      acts.open({ section: index, index: at }, typed)
    })
  }
  return (
    <section
      ref={setNodeRef}
      aria-label={name}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={cn('flex min-w-0 flex-col gap-2', isDragging && 'opacity-0')}
    >
      <div className="flex min-h-11 items-center gap-2">
        <h2 className="flex max-w-40 min-w-0 flex-[0_1_10rem] font-sans">
          <button
            type="button"
            onClick={() => onOpen(index)}
            aria-label={t('chordPlayer.sectionOpen', { name })}
            title={t('chordPlayer.sectionOpen', { name })}
            className={cn(PILL, 'min-w-0 flex-auto justify-start font-semibold')}
          >
            <span className="truncate">{name}</span>
          </button>
        </h2>
        <button
          type="button"
          onClick={() =>
            onChange(index, {
              repeats:
                section.repeats >= SECTION_REPEATS.max ? SECTION_REPEATS.min : section.repeats + 1,
            })
          }
          aria-label={t('chordPlayer.plays', { count: section.repeats })}
          title={t('chordPlayer.repeat')}
          className={PILL}
        >
          {t('chordPlayer.times', { count: section.repeats })}
        </button>
        {variations > 1 ? (
          <button
            type="button"
            onClick={() => {
              const order = VARIATIONS.filter((each) => each <= variations)
              const next = order[(order.indexOf(section.variation) + 1) % order.length]
              if (next !== undefined) onChange(index, { variation: next })
            }}
            title={t('chordPlayer.variation')}
            className={PILL}
          >
            {t('chordPlayer.variationN', { n: section.variation })}
          </button>
        ) : null}
        <button
          type="button"
          onClick={() => onDelete(index)}
          aria-label={t('chordPlayer.deleteNamed', { name })}
          title={t('chordPlayer.deleteSection')}
          className="grid size-11 shrink-0 place-items-center rounded-control text-muted-foreground transition-colors duration-150 ease-out hover:bg-muted"
        >
          <Trash2 aria-hidden className="size-[18px]" />
        </button>
        <span aria-hidden className="flex-1" />
        <DragHandle
          label={t('chordPlayer.drag', { name })}
          ref={setActivatorNodeRef}
          {...attributes}
          {...listeners}
        />
      </div>
      {tag !== null ? (
        <button
          type="button"
          onClick={() => onTag(index)}
          aria-label={t('chordPlayer.arranger.tag', {
            name,
            marks: tag || t('chordPlayer.arranger.unset'),
          })}
          title={t('chordPlayer.arranger.tag', {
            name,
            marks: tag || t('chordPlayer.arranger.unset'),
          })}
          className={cn(
            'relative -mt-1.5 h-[30px] max-w-full self-start truncate rounded-tile px-3 text-footnote font-semibold shadow-[inset_0_0_0_1px_var(--color-border)] transition-colors duration-150 ease-out before:absolute before:inset-x-0 before:-inset-y-[7px] before:content-[""] hover:bg-muted',
            !tag && 'text-muted-foreground',
          )}
        >
          {tag || t('chordPlayer.arranger.unset')}
        </button>
      ) : null}
      <SortableContext items={ids} strategy={STILL}>
        <ol
          ref={list}
          aria-label={t('chordPlayer.chordsOf', { name })}
          className="grid gap-2"
          style={{ gridTemplateColumns: template }}
        >
          {bars.flatMap((bar, at) =>
            bar.pieces.map((piece, p) => {
              const chord = chords[piece.chord]
              if (!chord) return null
              const now = lit === piece.chord
              const first = bar.pieces[0]
              return (
                <ChordTile
                  key={ids[piece.chord]}
                  id={ids[piece.chord] ?? ''}
                  chord={chord.chord}
                  beats={chord.beats}
                  columns={columns}
                  musicKey={musicKey}
                  names={names}
                  lit={now}
                  litBeat={now && beat !== null ? beat - piece.from : null}
                  selected={selected === piece.chord}
                  wrong={
                    bar.wrong && p === bar.pieces.length - 1 && first
                      ? t('chordPlayer.wrongBar', { bar: at + 1, count: bar.beats, beats: perBar })
                      : null
                  }
                  wrongAt={first?.chord ?? 0}
                  joinStart={p > 0}
                  joinEnd={p < bar.pieces.length - 1}
                  section={index}
                  index={piece.chord}
                  acts={acts}
                />
              )
            }),
          )}
          <li
            ref={endDrop}
            className="@container flex min-w-11"
            style={{ gridColumn: `span ${chords.length === 0 ? 4 : wide ? 1 : 2}` }}
          >
            <button
              type="button"
              aria-label={t('chordPlayer.addChord', { name })}
              title={t('chordPlayer.addChord', { name })}
              onClick={() => addAndOpen()}
              data-add
              onKeyDown={(event) => {
                if (event.metaKey || event.ctrlKey || event.altKey) return
                if (ARROWS.has(event.key)) {
                  const next = tileToward(event.currentTarget, event.key)
                  if (next) {
                    event.preventDefault()
                    next.focus()
                  }
                  return
                }
                if (!/^[a-g]$/i.test(event.key)) return
                event.preventDefault()
                addAndOpen(event.key.toUpperCase())
              }}
              className={cn(
                'flex h-[60px] flex-1 items-center justify-center gap-2 rounded-tile px-3 @max-[9.5rem]:flex-col @max-[9.5rem]:gap-0.5 text-center text-[15px] leading-5 font-semibold text-balance text-muted-foreground shadow-[0_0_0_1px_var(--color-border)] transition-colors duration-150 ease-out hover:bg-muted lg:h-[76px]',
                overEnd && 'bg-primary/35',
              )}
            >
              {chords.length === 0 ? (
                <>
                  <Plus aria-hidden className="size-5" />
                  {t('chordPlayer.addAChord')}
                </>
              ) : (
                <Plus aria-hidden className="size-6" />
              )}
            </button>
          </li>
        </ol>
      </SortableContext>
    </section>
  )
})
