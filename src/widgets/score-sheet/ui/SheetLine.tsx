import { memo, useEffect, useEffectEvent, useRef, type Ref } from 'react'
import { layerStaff, type Layer, type NoteLayer } from '@/features/score-editor'
import { markId, pedalId } from '@/shared/lib/notation'
import type { Midi, Tick } from '@/shared/lib/music'
import { beatGrid, type StaffId, type StaffLabels } from '@/shared/lib/notation'
import { cn, useElementSize } from '@/shared/lib'
import { LazyScoreView, useCanvasReveal } from '@/shared/ui'
import type { LineSheet } from '../model/line-sheets'
import { labelRow, labelScale, type ScoreLayout } from '@/shared/ui/score'
import type { SheetField } from '../model/field-place'
import type { EditPrinted } from '../model/printed'
import { LineOverlay } from './LineOverlay'
import type { SheetMarks } from './MarkTargets'

function topInSight(element: Element): boolean {
  const { top } = element.getBoundingClientRect()
  return top >= 0 && top < window.innerHeight
}

function EngravedHeight({
  layout,
  scale,
  onHeight,
}: {
  layout: ScoreLayout
  scale: number
  onHeight: (height: number) => void
}) {
  const tell = useEffectEvent((engraving: ScoreLayout) => {
    if (engraving.height > 0 && scale > 0) onHeight(engraving.height / scale)
  })
  useEffect(() => tell(layout), [layout])
  return null
}

export const SheetLine = memo(function SheetLine({
  sheet,
  layer,
  caret,
  playhead,
  chordNote,
  grace,
  selection,
  onPlace,
  onReach,
  onDeselect,
  placesOf,
  tapsOf,
  chordNames,
  fingers,
  headings,
  edit,
  labels,
  staves,
  barsInAll = 0,
  scale = 1,
  print = false,
  justify = true,
  onWrite,
  onDrag,
  onLengthen,
  onSpace,
  onChordMove,
  onSyllableMove,
  onClefMove,
  onEndingStretch,
  onSectionMove,
  onCopyTo,
  gap,
  field = null,
  fieldAnchor,
  onField,
  onEngraved,
  marks,
}: {
  marks?: SheetMarks | undefined
  onEngraved?: ((height: number) => void) | undefined
  field?: SheetField | null
  fieldAnchor?: Ref<HTMLDivElement> | undefined
  onField?: ((field: SheetField, tick: Tick, layer: Layer) => void) | undefined
  onWrite?: ((tick: Tick, layer: Layer, key: Midi) => void) | undefined
  onDrag?: ((steps: number, joins: boolean) => void) | undefined
  onLengthen?: ((steps: number, joins: boolean) => void) | undefined
  onSpace?: ((spaces: number, joins: boolean) => void) | undefined
  onChordMove?: ((from: Tick, to: Tick, joins: boolean) => boolean) | undefined
  onSyllableMove?: ((verse: number, from: Tick, to: Tick, joins: boolean) => boolean) | undefined
  onClefMove?: ((staff: StaffId, from: number, to: number, joins: boolean) => boolean) | undefined
  onEndingStretch?: ((bar: number, to: number, joins: boolean) => boolean) | undefined
  onSectionMove?: ((section: number, to: number, joins: boolean) => boolean) | undefined
  onCopyTo?: ((tick: Tick, layer: NoteLayer) => void) | undefined
  gap: number
  scale?: number
  print?: boolean
  justify?: boolean
  sheet: LineSheet
  layer: Layer
  caret: Tick | null
  playhead: { readonly tick: Tick; readonly clock: () => Tick | null } | null
  chordNote: Midi | null
  grace: boolean
  selection: { readonly from: Tick; readonly to: Tick } | null
  onPlace: (tick: Tick, layer: Layer, extend: boolean, key?: Midi, grace?: boolean) => void
  onReach: (tick: Tick) => void
  onDeselect: () => void
  placesOf: (layer: Layer) => readonly Tick[]
  tapsOf: (layer: Layer) => readonly Tick[]
  chordNames: boolean
  fingers: boolean
  headings: readonly string[]
  edit: EditPrinted
  labels?: StaffLabels | undefined
  staves: readonly StaffId[]
  barsInAll?: number
}) {
  const ref = useRef<HTMLDivElement>(null)
  const { width } = useElementSize(ref)
  const holdsCaret = caret !== null
  const row = labelRow(chordNames, scale, print)
  const staff = layer === 'chords' ? null : layerStaff(layer)
  const end = sheet.line.start + sheet.line.bars.reduce((sum, placed) => sum + placed.bar.ticks, 0)
  const marksHere = (marks?.chosen ?? [])
    .filter((mark) => mark.tick >= sheet.line.start && mark.tick < end)
    .map((mark) =>
      mark.kind === 'pedal'
        ? pedalId(mark.tick - sheet.line.start)
        : markId(layerStaff(mark.layer), mark.tick - sheet.line.start, mark.kind),
    )
  const markHere = marksHere.length > 0 ? { from: 0, to: 0, marks: marksHere } : undefined
  const selected =
    markHere ??
    (staff === null
      ? undefined
      : selection
        ? {
            staff,
            from: selection.from - sheet.line.start,
            to: selection.to - sheet.line.start,
          }
        : caret === null
          ? undefined
          : { staff, from: caret, to: caret + 1, midi: chordNote ?? undefined, grace })
  const held = useRef<boolean | null>(null)
  const reveal = useCanvasReveal()
  useEffect(() => {
    const line = ref.current
    const before = held.current
    held.current = holdsCaret
    if (!holdsCaret || !line || before === true) return
    if (reveal) {
      reveal(line)
      return
    }
    if (before === null && topInSight(line)) return
    line.scrollIntoView({ block: 'nearest' })
  }, [holdsCaret, reveal])
  return (
    <div
      ref={ref}
      data-slot="sheet-line"
      className={cn('relative', !justify && 'overflow-x-auto overscroll-x-contain scrollbar-none')}
      style={{ paddingTop: row }}
    >
      <LazyScoreView
        scale={scale}
        fingers={fingers}
        score={sheet.score}
        timeBefore={sheet.timeBefore}
        next={sheet.next}
        labels={labels}
        staves={staves}
        selected={selected}
        gap={gap}
        fill={justify && width > 0 ? width : undefined}
        bars={
          barsInAll > 0 ? { at: (sheet.line.bars[0]?.index ?? 0) + 1, of: barsInAll } : undefined
        }
      >
        {(layout) => (
          <>
            {onEngraved ? (
              <EngravedHeight layout={layout} scale={scale} onHeight={onEngraved} />
            ) : null}
            <LineOverlay
              layout={layout}
              music={sheet.music}
              line={sheet.line}
              layer={layer}
              caret={caret}
              chordNote={chordNote}
              playhead={playhead}
              scroller={justify ? undefined : ref}
              tapsOf={tapsOf}
              selection={selection}
              beats={beatGrid(sheet.score.measures)}
              onPlace={onPlace}
              onReach={onReach}
              onDeselect={onDeselect}
              placesOf={placesOf}
              chordNames={chordNames}
              row={row}
              labels={labelScale(scale, print)}
              headings={headings}
              edit={edit}
              onWrite={onWrite}
              onDrag={onDrag}
              onLengthen={onLengthen}
              onSpace={onSpace}
              onChordMove={onChordMove}
              onSyllableMove={onSyllableMove}
              onClefMove={onClefMove}
              onEndingStretch={onEndingStretch}
              onSectionMove={onSectionMove}
              onCopyTo={onCopyTo}
              gap={gap}
              field={field}
              fieldAnchor={fieldAnchor}
              onField={onField}
              marks={marks}
            />
          </>
        )}
      </LazyScoreView>
    </div>
  )
})
