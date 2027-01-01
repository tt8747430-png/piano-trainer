import { use } from 'react'
import { usePageToShow } from '@/features/edit-score'
import { hasFinePointer } from '@/shared/lib'
import { keySignature } from '@piano/music'
import type { Score, StaffId, TimedMusic } from '@piano/music/notation'
import type { ScoreLayout } from '@piano/ui/score'
import { AddOnDragShown } from '../model/add-on-drag'
import { CaretShown } from '../model/caret-shown'
import type { AroundChords } from '../model/sheet-measures'
import type { Chosen } from '../model/chosen'
import { caretBox } from '../model/editor-marks'
import type { LineCaret } from '../model/line-caret'
import { SheetCommentsShown } from '../model/sheet-comments'
import { useSheetGestures } from '../model/sheet-gestures'
import { barHolding } from '../model/system-bars'
import { layerOfNote, staffOfLayer, type SystemBars } from '../model/system-music'
import { useWrittenChords } from '../model/use-written-chords'
import { useChordRow } from '../model/use-chord-row'
import { AccidGrips } from './AccidGrips'
import { ArcGrip } from './ArcGrip'
import { Barlines } from './Barlines'
import { BarMarks } from './BarMarks'
import { BarTaps } from './BarTaps'
import { CaretInSight } from './CaretInSight'
import { ChordBoxes } from './ChordBoxes'
import { CommentMarks } from './CommentMarks'
import { FieldAnchor } from './FieldAnchor'
import { LineEnd } from './LineEnd'
import { MarkTargets } from './MarkTargets'
import { NoteDrag } from './NoteDrag'
import { PrintedSigns } from './PrintedSigns'
import { Rests } from './Rests'
import { StaffGaps } from './StaffGaps'
import { SystemGrip } from './SystemGrip'
import { StaffNames } from './StaffNames'
import { StemTips } from './StemTips'
import { Syllables } from './Syllables'
import { SystemLabels } from './SystemLabels'
import { Tuplets } from './Tuplets'

export function SystemOverlay({
  layout,
  score,
  staves,
  music,
  system,
  chosen,
  chordSymbols,
  headings,
  room,
  around,
  labelSize,
  gap,
  onPages,
}: {
  layout: ScoreLayout
  score: Score
  staves: readonly StaffId[]
  music: TimedMusic
  system: SystemBars
  chosen: Chosen
  chordSymbols: boolean
  headings: readonly string[]
  room: number
  around: AroundChords
  labelSize: number
  gap: number
  onPages: boolean
}) {
  const gestures = useSheetGestures()
  const comments = use(SheetCommentsShown)
  const addsOnDrag = use(AddOnDragShown)
  const writes = use(CaretShown)
  const written = useWrittenChords(music, score, staves)
  const chords = chordSymbols ? written : null
  const chordRow = useChordRow(layout, chords, {
    room,
    labelSize,
    around,
  })
  const { layer, field } = chosen
  const staff = staffOfLayer(layout.staves, layer)
  const caret: LineCaret | null =
    chosen.caret === null
      ? null
      : {
          tick: chosen.caret - system.start,
          onNote:
            staff !== undefined &&
            music.notes.some(
              (n) => layerOfNote(n) === layer && system.start + n.startTick === chosen.caret,
            ),
          writes: writes && chosen.selection === null && hasFinePointer(),
        }
  const caretBar = chosen.caret === null ? undefined : barHolding(system, chosen.caret)?.index
  const atCaret = caret && staff ? { staff: staff.staff, tick: caret.tick } : null
  const note = caret?.onNote && chosen.marks.length === 0 ? atCaret : null
  const caretLeft = usePageToShow((state) => state.caretLeft !== null)
  const heads = note
    ? (layout.heads ?? []).filter((head) => head.tick === note.tick && head.staff === note.staff)
    : []
  const fieldOver = field?.kind === 'chord' ? (layer === 'chords' ? chordRow : null) : staff?.staff
  const chordChosen =
    layer === 'chords' &&
    field?.kind !== 'chord' &&
    chordRow?.printed.some((chord) => chord.startTick === caret?.tick)
  return (
    <>
      {caret ? (
        <CaretInSight
          box={caretBox(layout, {
            staves: chosen.caretStaves,
            tick: caret.tick,
            row: { height: room, size: labelSize },
          })}
          left={caretLeft}
        />
      ) : null}
      <SystemLabels
        layout={layout}
        music={music}
        system={system}
        headings={headings}
        chords={chords}
        row={room}
        size={labelSize}
        diagrams={around.diagrams}
        onSectionMove={gestures.onSectionMove}
        onItemMove={gestures.onItemMove}
      />
      {field && caret && fieldOver ? (
        <FieldAnchor
          onAnchor={gestures.fields.onAnchor}
          layout={layout}
          start={system.start}
          field={field}
          at={caret.tick}
          chordNote={chosen.chordNote}
          over={fieldOver}
        />
      ) : null}
      {caret && staff && (caret.onNote || addsOnDrag) ? (
        <NoteDrag
          layout={layout}
          system={system}
          music={music}
          staff={staff}
          caret={caret}
          onHeads={note !== null}
          gestures={gestures.notes}
          keyAt={gestures.places.keyAt}
          onWrite={gestures.places.onWrite}
        />
      ) : null}
      <LineEnd
        layout={layout}
        system={system}
        chosen={caret !== null}
        onLineEnd={gestures.onLineEnd}
      />
      {onPages ? (
        <SystemGrip
          layout={layout}
          system={system}
          chosen={caret !== null}
          onSystemMove={gestures.onSystemMove}
        />
      ) : null}
      <StaffGaps layout={layout} gap={gap} onSpace={gestures.onSpace} />
      <PrintedSigns
        layout={layout}
        system={system}
        keyless={keySignature(music.bars[0]?.key ?? music.key) === 0}
        caretBar={caretBar}
        onClefMove={gestures.onClefMove}
      />
      <StaffNames layout={layout} />
      <BarMarks
        layout={layout}
        system={system}
        caretBar={caretBar}
        onItemMove={gestures.onItemMove}
        onEndingStretch={gestures.onEndingStretch}
      />
      <Barlines layout={layout} system={system} />
      <Tuplets
        layout={layout}
        system={system}
        caret={atCaret}
        onPlace={gestures.places.onPlace}
        onSide={gestures.onTupletSide}
      />
      {chordRow ? (
        <ChordBoxes
          layout={layout}
          system={system}
          row={chordRow}
          chosen={chordChosen ? chosen.caret : null}
          held={heads}
          gestures={gestures.chords}
        />
      ) : null}
      {staff ? (
        <Syllables
          layout={layout}
          system={system}
          staff={staff.staff}
          chosen={chosen.caret}
          onOpen={gestures.fields.onOpen}
          onMove={gestures.onSyllableMove}
          onItemMove={gestures.onItemMove}
        />
      ) : null}
      <Rests
        layout={layout}
        system={system}
        chosen={chosen.caret}
        staves={chosen.caretStaves}
        written={caret?.writes ? atCaret : null}
        onPlace={gestures.places.onPlace}
        onItemMove={gestures.onItemMove}
      />
      {comments ? <CommentMarks layout={layout} system={system} comments={comments} /> : null}
      <MarkTargets
        layout={layout}
        system={system}
        chosen={chosen.marks}
        held={heads}
        gestures={gestures.marks}
      />
      <StemTips
        layout={layout}
        system={system}
        chosen={note}
        onPlace={gestures.places.onPlace}
        gestures={gestures.stems}
      />
      {note ? (
        <>
          <AccidGrips
            layout={layout}
            system={system}
            caret={note.tick}
            staff={note.staff}
            onAccidOff={gestures.onAccidOff}
          />
          <ArcGrip
            layout={layout}
            system={system}
            caret={note.tick}
            staff={note.staff}
            voice={chosen.voice}
            onArc={gestures.onArc}
          />
        </>
      ) : null}
      <BarTaps
        layout={layout}
        system={system}
        music={music}
        written={written}
        room={room}
        chordRow={chordRow}
        chosen={chosen}
        staff={staff}
        caret={caret}
        gestures={gestures.places}
        notes={gestures.notes}
        onOpen={gestures.fields.onOpen}
      />
    </>
  )
}
