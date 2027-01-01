import { ScoreView, StickyClefMargin, useCanvasReveal } from '@piano/ui/music'
import { memo, use, useEffect, useRef, type ComponentProps } from 'react'
import { layerStaff } from '@/entities/piece'
import { useEditorState } from '@/features/edit-score'
import { SLOT_HOOK, useElementSize, type PhoneSheetView } from '@piano/ui/lib'
import {
  isPedalMark,
  beatGrid,
  markIdsAt,
  pedalId,
  type StaffId,
  type StaffLabels,
} from '@piano/music/notation'
import { labelRow, labelScale, type ScorePlayhead } from '@piano/ui/score'
import { CaretShown } from '../model/caret-shown'
import type { AroundChords } from '../model/sheet-measures'
import type { Chosen } from '../model/chosen'
import { FIRST_BAR_HOOK } from '../model/dom-hooks'
import { lineOfBar } from '../model/next-line'
import { editorMarks } from '../model/editor-marks'
import type { SystemBars } from '../model/system-music'
import type { SystemSheet } from '../model/system-sheets'
import { NotesFirst } from './NotesFirst'
import { SystemOverlay } from './SystemOverlay'

const RING_ROOM = 6

export interface EditedPlayhead extends Omit<ScorePlayhead, 'nextLine'> {
  readonly nextBar: () => number | null
}

function chosenOnLine(
  { layer, caret, chordNote, grace, held, selection, marks }: Chosen,
  system: SystemBars,
): ComponentProps<typeof ScoreView>['selected'] {
  const { start } = system
  const chosenMarks = marks.flatMap((mark) =>
    isPedalMark(mark.kind)
      ? [pedalId(mark.tick - start, mark.kind)]
      : markIdsAt(layerStaff(mark.layer), mark.tick - start, mark.kind, {
          to: mark.to === undefined ? undefined : mark.to - start,
          voice: mark.voice,
        }),
  )
  if (chosenMarks.length > 0) return { from: 0, to: 0, marks: chosenMarks }
  if (layer === 'chords') return undefined
  const staff = layerStaff(layer)
  if (selection)
    return {
      staff,
      more: (selection.staves ?? []).flatMap((each) =>
        each === 'chords' || each === layer ? [] : [layerStaff(each)],
      ),
      from: selection.from - start,
      to: selection.to - start,
    }
  const tied = held.map(({ midi, from, to }) => ({ midi, from: from - start, to: to - start }))
  if (caret === null) return tied.length > 0 ? { staff, from: 0, to: 0, held: tied } : undefined
  const at = caret - start
  return { staff, from: at, to: at + 1, midi: chordNote ?? undefined, grace, held: tied }
}

function topInSight(element: Element): boolean {
  const { top } = element.getBoundingClientRect()
  return top >= 0 && top < window.innerHeight
}

export const EditSheetSystem = memo(function EditSheetSystem({
  sheet,
  view,
  chosen,
  playhead,
  draw,
  scale,
  gap,
  spread,
  stretchLastPast,
  chordRow,
  around,
  chordSymbols,
  fingers,
  names,
  headings,
  labels,
  staves,
  barsInAll,
}: {
  sheet: SystemSheet
  view: PhoneSheetView
  chosen: Chosen
  playhead: EditedPlayhead | undefined
  draw: 'near' | 'now'
  scale: number
  gap: number
  spread: number | undefined
  stretchLastPast: number
  chordRow: boolean
  around: AroundChords
  chordSymbols: boolean
  fingers: boolean
  names: boolean
  headings: readonly string[]
  labels: StaffLabels | undefined
  staves: readonly StaffId[]
  barsInAll: number
}) {
  const ref = useRef<HTMLDivElement>(null)
  const { width } = useElementSize(ref)
  const { system, music, score } = sheet
  const { start } = system
  const { layer, selection, field } = chosen
  const caret = chosen.caret === null ? null : chosen.caret - start
  const holdsCaret = caret !== null
  const last = score.measures.at(-1)
  const stop = useEditorState(({ insertStop }) => {
    const at = insertStop === null ? -1 : insertStop - start
    return last && at >= 0 && at < last.startTick + last.ticks ? at : null
  })
  const print = view !== 'reflow'
  const across = view === 'panorama'
  const row = labelRow(chordRow, 1, print, around.inRow)
  const labelSize = labelScale(1, print)
  const firstBar = system.bars[0]?.index ?? 0
  const onChord =
    layer === 'chords' && chordSymbols && music.chords.some((chord) => chord.startTick === caret)
  const caretDrawn =
    use(CaretShown) &&
    !selection &&
    !onChord &&
    field?.kind !== 'chord' &&
    chosen.marks.length === 0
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
      {...FIRST_BAR_HOOK.on(firstBar)}
      className="pointer-events-none relative *:not-[.pointer-events-none]:pointer-events-auto"
      style={{ paddingTop: row + RING_ROOM, marginTop: -RING_ROOM }}
    >
      {across ? <StickyClefMargin system={ref} /> : null}
      <ScoreView
        scale={scale}
        fingers={fingers}
        names={names}
        score={score}
        timeBefore={sheet.timeBefore}
        next={sheet.next}
        labels={labels}
        staves={staves}
        selected={chosenOnLine(chosen, system)}
        gap={gap}
        spread={spread}
        labelRow={row}
        labelSize={labelSize}
        fill={!across && width > 0 ? width : undefined}
        stretchLastPast={stretchLastPast}
        bars={barsInAll > 0 ? { at: firstBar + 1, of: barsInAll } : undefined}
        draw={draw}
        marks={(layout) =>
          editorMarks(layout, {
            start,
            layer,
            row: { height: row, size: labelSize },
            beats: beatGrid(score.measures, score.meter),
            selection,
            caret: caretDrawn ? caret : null,
            caretStaves: chosen.caretStaves,
            stop,
          })
        }
        playhead={
          playhead && {
            ...playhead,
            nextLine: () => {
              const bar = playhead.nextBar()
              return bar === null ? null : lineOfBar(bar, ref.current)
            },
          }
        }
      >
        {(layout) => (
          <NotesFirst layout={layout}>
            <SystemOverlay
              layout={layout}
              score={score}
              staves={staves}
              music={music}
              system={system}
              chosen={chosen}
              chordSymbols={chordSymbols}
              headings={headings}
              room={row}
              around={around}
              labelSize={labelSize}
              gap={gap}
              onPages={view === 'page'}
            />
          </NotesFirst>
        )}
      </ScoreView>
    </div>
  )
})
