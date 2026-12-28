import { useDroppable } from '@dnd-kit/core'
import { SortableContext } from '@dnd-kit/sortable'
import { ChevronsUpDown, Copy, Plus, Trash2 } from 'lucide-react'
import { memo, useMemo, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import type { ProgressionNames } from '@/entities/settings'
import { cn, elementsIn, useMediaQuery, useSortableItem, useLocale } from '@piano/ui/lib'
import { ActionMenu, DragHandle, standAt } from '@piano/ui'
import {
  sectionKindName,
  sectionBars,
  sectionChords,
  SECTION_REPEATS,
  SHEET_SECTION_KINDS,
  type SheetMeter,
  type SheetSection as Section,
} from '@piano/music/arrangement'
import { beatsPerBar, type Key } from '@piano/music'
import { WIDER_THAN_PHONE } from '../model/lit-keys'
import type { SheetLayout } from '../model/sheet-columns'
import { chordDragId, endDragId, sectionDragId } from '../model/sheet-dnd'
import { ChordTile, type TileActs } from './ChordTile'
import { ARROWS, revealChord, tileToward } from './tile-focus'

const STILL = () => null

const VARIATIONS = [1, 2, 3, 4] as const
const REPEATS = Array.from(
  { length: SECTION_REPEATS.max - SECTION_REPEATS.min + 1 },
  (_, at) => SECTION_REPEATS.min + at,
)

const PILL =
  'relative flex h-9 min-w-0 shrink-0 items-center gap-1 rounded-inner bg-muted px-3 text-subhead whitespace-nowrap tabular-nums transition-colors duration-quick hover:duration-0 ease-out before:absolute before:inset-x-0 before:-inset-y-1 before:content-[""] hover:brightness-95'

function PillValue({ label, value }: { label?: string; value: string }) {
  return (
    <>
      {label ? <span className="sr-only">{label} </span> : null}
      <span className="truncate">{value}</span>
      <ChevronsUpDown aria-hidden className="-me-1 size-3.5 shrink-0 text-muted-foreground" />
    </>
  )
}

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
  onDuplicate,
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
  onDuplicate: ((index: number) => void) | null
  onChange(index: number, change: Partial<Pick<Section, 'kind' | 'repeats' | 'variation'>>): void
  onDelete(index: number): void
  tag: string | null
  onTag(index: number): void
}) {
  const { t } = useTranslation(['practice', 'piece'])
  const locale = useLocale()
  const name = sectionKindName(section.kind, locale)
  const bars = useMemo(() => sectionBars(section, meter), [section, meter])
  const perBar = beatsPerBar(meter)
  const wide = useMediaQuery(WIDER_THAN_PHONE)
  const chords = useMemo(() => sectionChords(section), [section])
  const list = useRef<HTMLOListElement>(null)
  const { columns, template } = layout
  const { attributes, listeners, setActivatorNodeRef, setNodeRef, style, isDragging } =
    useSortableItem({ id: sectionDragId(index) })
  const { setNodeRef: endDrop, isOver: overEnd } = useDroppable({ id: endDragId(index) })
  const ids = useMemo(
    () => Array.from({ length: chords.length }, (_, at) => chordDragId(index, at)),
    [chords.length, index],
  )
  const addAndOpen = (typed?: string) => {
    const at = chords.length
    acts.add(index, typed)
    requestAnimationFrame(() => {
      const added = elementsIn(list.current, '[aria-roledescription]', HTMLElement)
      const tile = added.at(-1)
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
      style={style}
      className={cn('flex min-w-0 flex-col gap-2', isDragging && 'opacity-0')}
    >
      <div className="flex items-start gap-2">
        <div className="flex min-h-11 min-w-0 flex-1 flex-wrap items-center gap-2">
          <h2 className="flex max-w-full min-w-0 font-sans sm:min-w-40">
            <ActionMenu
              label={t('chordPlayer.section')}
              button={
                <button
                  type="button"
                  className={cn(PILL, 'min-w-0 flex-auto justify-between font-semibold')}
                >
                  <PillValue value={name} />
                </button>
              }
              actions={[
                ...SHEET_SECTION_KINDS.map((kind) => ({
                  key: kind,
                  label: sectionKindName(kind, locale),
                  group: t('chordPlayer.section'),
                  checked: kind === section.kind,
                  onSelect: () => onChange(index, { kind }),
                })),
                {
                  key: 'duplicate',
                  label: t('chordPlayer.duplicateSection'),
                  icon: Copy,
                  hidden: onDuplicate === null,
                  onSelect: () => onDuplicate?.(index),
                },
                {
                  key: 'delete',
                  label: t('chordPlayer.deleteSection'),
                  icon: Trash2,
                  destructive: true,
                  onSelect: () => onDelete(index),
                },
              ]}
            />
          </h2>
          <ActionMenu
            label={t('chordPlayer.repeat')}
            button={
              <button type="button" className={PILL}>
                <PillValue
                  label={t('chordPlayer.repeat')}
                  value={t('chordPlayer.times', { count: section.repeats })}
                />
              </button>
            }
            actions={REPEATS.map((repeats) => ({
              key: String(repeats),
              label: t('chordPlayer.times', { count: repeats }),
              group: t('chordPlayer.repeat'),
              checked: repeats === section.repeats,
              onSelect: () => onChange(index, { repeats }),
            }))}
          />
          {variations > 1 ? (
            <ActionMenu
              label={t('chordPlayer.variationOf')}
              button={
                <button type="button" className={PILL}>
                  <PillValue value={t('chordPlayer.variationN', { n: section.variation })} />
                </button>
              }
              actions={VARIATIONS.filter((each) => each <= variations).map((variation) => ({
                key: String(variation),
                label: t('chordPlayer.variationN', { n: variation }),
                group: t('chordPlayer.variationOf'),
                checked: variation === section.variation,
                onSelect: () => onChange(index, { variation }),
              }))}
            />
          ) : null}
        </div>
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
            'relative -mt-1.5 h-[30px] max-w-full self-start truncate rounded-inner px-3 text-footnote font-semibold line-in transition-colors duration-quick hover:duration-0 ease-out before:absolute before:inset-x-0 before:-inset-y-[7px] before:content-[""] hover:bg-muted',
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
                'flex h-[60px] narrow-phone:h-auto narrow-phone:min-h-[60px] narrow-phone:py-2 flex-1 items-center justify-center gap-2 rounded-inner px-3 @max-[9.5rem]:flex-col @max-[9.5rem]:gap-0.5 text-center text-subhead leading-5 font-semibold text-balance text-muted-foreground line-out transition-colors duration-quick hover:duration-0 ease-out hover:bg-muted lg:h-[76px]',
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
