import { ScoreView, StickyClefMargin, useCanvasReveal } from '@piano/ui/music'
import type { SheetGestures } from '../model/gestures'
import { FIRST_BAR_HOOK } from '../model/dom-hooks'
import type { SheetPlayhead } from '../model/use-heard-playhead'
import { memo, use, useEffect, useRef } from 'react'
import { layerStaff, type Layer } from '@/entities/piece'
import { markIdsAt, pedalId, beatGrid, type StaffId, type StaffLabels } from '@piano/music/notation'
import type { Midi, Tick } from '@piano/music'
import { SLOT_HOOK, useElementSize } from '@piano/ui/lib'
import { CaretShown } from '../model/caret-shown'
import { editorMarks } from '../model/editor-marks'
import type { SystemSheet } from '../model/system-sheets'
import { labelRow, labelScale } from '@piano/ui/score'
import type { SheetField } from '@/features/edit-score'
import type { EditPrinted } from '../model/printed'
import { NotesFirst } from './NotesFirst'
import { SystemOverlay } from './SystemOverlay'
import type { SheetMarks } from './MarkTargets'

const RING_ROOM = 6

function topInSight(element: Element): boolean {
  const { top } = element.getBoundingClientRect()
  return top >= 0 && top < window.innerHeight
}

export const EditSheetSystem = memo(function EditSheetLine({
  sheet,
  layer,
  caret,
  playhead,
  nextLine,
  draw,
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
  chordRow,
  field = null,
  marks,
  ...gestures
}: SheetGestures & {
  marks?: SheetMarks | undefined
  field?: SheetField | null
  gap: number
  chordRow: boolean
  scale?: number
  print?: boolean
  across?: boolean
  sheet: SystemSheet
  layer: Layer
  caret: Tick | null
  playhead: SheetPlayhead | null
  nextLine: (() => HTMLElement | null) | undefined
  draw: 'near' | 'now'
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
  const row = labelRow(chordRow, scale, print)
  const staff = layer === 'chords' ? null : layerStaff(layer)
  const end =
    sheet.system.start + sheet.system.bars.reduce((sum, placed) => sum + placed.bar.ticks, 0)
  const marksHere = (marks?.chosen ?? [])
    .filter((mark) => mark.tick >= sheet.system.start && mark.tick < end)
    .flatMap((mark) =>
      mark.kind === 'pedal'
        ? [pedalId(mark.tick - sheet.system.start)]
        : markIdsAt(
            layerStaff(mark.layer),
            mark.tick - sheet.system.start,
            mark.kind,
            mark.to === undefined ? undefined : mark.to - sheet.system.start,
          ),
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
            from: selection.from - sheet.system.start,
            to: selection.to - sheet.system.start,
          }
        : caret === null
          ? undefined
          : { staff, from: caret, to: caret + 1, midi: chordNote ?? undefined, grace })
  const onChord =
    layer === 'chords' &&
    chordSymbols &&
    sheet.music.chords.some((chord) => chord.startTick === caret)
  const caretDrawn =
    use(CaretShown) && !selection && !onChord && field?.kind !== 'chord' && !marks?.chosen.length
  const held = useRef<boolean | null>(null)
  const reveal = useCanvasReveal()
  useEffect(() => {
    const system = ref.current
    const before = held.current
    held.current = holdsCaret
    if (!holdsCaret || !system || before === true) return
    if (reveal) {
      reveal(system)
      return
    }
    if (before === null && topInSight(system)) return
    system.scrollIntoView({ block: 'nearest' })
  }, [holdsCaret, reveal])
  return (
    <div
      ref={ref}
      {...SLOT_HOOK.on('sheet-system')}
      {...FIRST_BAR_HOOK.on(sheet.system.bars[0]?.index ?? 0)}
      className="relative"
      style={{ paddingTop: row + RING_ROOM }}
    >
      {across ? <StickyClefMargin system={ref} /> : null}
      <ScoreView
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
        labelRow={row}
        labelSize={labelScale(scale, print)}
        fill={!across && width > 0 ? width : undefined}
        bars={
          barsInAll > 0 ? { at: (sheet.system.bars[0]?.index ?? 0) + 1, of: barsInAll } : undefined
        }
        draw={draw}
        marks={(layout) =>
          editorMarks(layout, {
            start: sheet.system.start,
            layer,
            row,
            beats: beatGrid(sheet.score.measures, sheet.score.meter),
            selection,
            caret: caretDrawn ? caret : null,
          })
        }
        playhead={
          playhead
            ? {
                tick: playhead.tick - sheet.system.start,
                clock: () => {
                  const at = playhead.clock()
                  return at === null ? null : at - sheet.system.start
                },
                playing: playhead.after !== null,
                nextLine,
              }
            : undefined
        }
      >
        {(layout) => (
          <NotesFirst layout={layout}>
            <SystemOverlay
              {...gestures}
              layout={layout}
              music={sheet.music}
              system={sheet.system}
              layer={layer}
              caret={caret}
              chordNote={chordNote}
              selection={selection}
              chordSymbols={chordSymbols}
              row={row}
              labels={labelScale(scale, print)}
              headings={headings}
              edit={edit}
              gap={gap}
              field={field}
              marks={marks}
            />
          </NotesFirst>
        )}
      </ScoreView>
    </div>
  )
})
