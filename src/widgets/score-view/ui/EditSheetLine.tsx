import type { SheetGestures } from '../model/gestures'
import { memo, useEffect, useRef } from 'react'
import { layerStaff, type Layer } from '@/entities/piece'
import { markIdsAt, pedalId, beatGrid, type StaffId, type StaffLabels } from '@/shared/lib/notation'
import type { Midi, Tick } from '@/shared/lib/music'
import { SLOT_HOOK, useElementSize } from '@/shared/lib'
import { LazyScoreView, MagicMargin, useCanvasReveal } from '@/shared/ui'
import type { LineSheet } from '../model/line-sheets'
import { labelRow, labelScale } from '@/shared/ui/score'
import type { SheetField } from '@/features/edit-score'
import type { EditPrinted } from '../model/printed'
import { LineOverlay } from './LineOverlay'
import type { SheetMarks } from './MarkTargets'

const RING_ROOM = 6

function topInSight(element: Element): boolean {
  const { top } = element.getBoundingClientRect()
  return top >= 0 && top < window.innerHeight
}

export const EditSheetLine = memo(function EditSheetLine({
  sheet,
  layer,
  caret,
  playhead,
  chordNote,
  grace,
  selection,
  chordSymbols,
  fingers,
  names,
  headings,
  edit,
  labels,
  staves,
  barsInAll = 0,
  scale = 1,
  print = false,
  across = false,
  gap,
  field = null,
  marks,
  ...gestures
}: SheetGestures & {
  marks?: SheetMarks | undefined
  field?: SheetField | null
  gap: number
  scale?: number
  print?: boolean
  across?: boolean
  sheet: LineSheet
  layer: Layer
  caret: Tick | null
  playhead: { readonly tick: Tick; readonly clock: () => Tick | null } | null
  chordNote: Midi | null
  grace: boolean
  selection: { readonly from: Tick; readonly to: Tick; readonly staves?: readonly Layer[] } | null
  chordSymbols: boolean
  fingers: boolean
  names: boolean
  headings: readonly string[]
  edit: EditPrinted
  labels?: StaffLabels | undefined
  staves: readonly StaffId[]
  barsInAll?: number
}) {
  const ref = useRef<HTMLDivElement>(null)
  const { width } = useElementSize(ref)
  const holdsCaret = caret !== null
  const row = labelRow(chordSymbols, scale, print)
  const staff = layer === 'chords' ? null : layerStaff(layer)
  const end = sheet.line.start + sheet.line.bars.reduce((sum, placed) => sum + placed.bar.ticks, 0)
  const marksHere = (marks?.chosen ?? [])
    .filter((mark) => mark.tick >= sheet.line.start && mark.tick < end)
    .flatMap((mark) =>
      mark.kind === 'pedal'
        ? [pedalId(mark.tick - sheet.line.start)]
        : markIdsAt(layerStaff(mark.layer), mark.tick - sheet.line.start, mark.kind),
    )
  const markHere = marksHere.length > 0 ? { from: 0, to: 0, marks: marksHere } : undefined
  const selected =
    markHere ??
    (staff === null
      ? undefined
      : selection
        ? {
            staff,
            more: (selection.staves ?? []).flatMap((each) =>
              each === 'chords' || each === layer ? [] : [layerStaff(each)],
            ),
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
      {...SLOT_HOOK.on('sheet-line')}
      className="relative"
      style={{ paddingTop: row + RING_ROOM }}
    >
      {across ? <MagicMargin line={ref} /> : null}
      <LazyScoreView
        scale={scale}
        fingers={fingers}
        names={names}
        score={sheet.score}
        timeBefore={sheet.timeBefore}
        next={sheet.next}
        labels={labels}
        staves={staves}
        selected={selected}
        gap={gap}
        fill={!across && width > 0 ? width : undefined}
        numbered={across}
        bars={
          barsInAll > 0 ? { at: (sheet.line.bars[0]?.index ?? 0) + 1, of: barsInAll } : undefined
        }
      >
        {(layout) => (
          <>
            <LineOverlay
              {...gestures}
              layout={layout}
              music={sheet.music}
              line={sheet.line}
              layer={layer}
              caret={caret}
              chordNote={chordNote}
              playhead={playhead}
              selection={selection}
              beats={beatGrid(sheet.score.measures)}
              chordSymbols={chordSymbols}
              row={row}
              labels={labelScale(scale, print)}
              headings={headings}
              edit={edit}
              gap={gap}
              field={field}
              marks={marks}
            />
          </>
        )}
      </LazyScoreView>
    </div>
  )
})
