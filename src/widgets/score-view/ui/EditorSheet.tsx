import { useMemo } from 'react'
import { HiddenMarksShown, NoteRangesShown } from '@piano/ui/score'
import { selectScoreView, useSettings } from '@/entities/settings'
import {
  noteRanges,
  useCommentForm,
  useComments,
  useEditorState,
  useScoreEditorContext,
} from '@/features/edit-score'
import { staffLayer } from '@/entities/piece'
import { singleStaff, type NoteRanges } from '@piano/music/notation'
import { usePlay } from '@/shared/lib/services'
import { AddOnDragShown } from '../model/add-on-drag'
import { CaretShown } from '../model/caret-shown'
import { SheetCommentsShown, type SheetComments } from '../model/sheet-comments'
import { printsWritten, sheetGestures, SheetGesturesGiven } from '../model/sheet-gestures'
import { useGestureList } from '../model/use-gesture-list'
import { ScoreLayoutShown } from './ScoreLayoutShown'
import { ScoreMenu } from './ScoreMenu'
import { ScoreSheet } from './ScoreSheet'

const NO_RANGES: NoteRanges = {}

const writtenRanges = (ranges: NoteRanges, shifts: readonly number[]): NoteRanges =>
  shifts.every((shift) => shift === 0)
    ? ranges
    : {
        ...ranges,
        ...Object.fromEntries(
          shifts.flatMap((shift, place) => {
            const range = ranges[singleStaff(place)]
            if (shift === 0 || !range) return []
            const moved = ([low, high]: readonly [number, number]): readonly [number, number] => [
              low + shift,
              high + shift,
            ]
            return [
              [
                singleStaff(place),
                { comfortable: moved(range.comfortable), professional: moved(range.professional) },
              ],
            ]
          }),
        ),
      }

export function EditorSheet({
  onAnchor,
  covered,
}: {
  covered?: { readonly right?: number; readonly bottom?: number } | undefined
  onAnchor: (anchor: HTMLDivElement | null) => void
}) {
  useGestureList()
  const {
    store,
    actions: { dispatch, run },
    view: { openField },
  } = useScoreEditorContext()
  const draft = useEditorState((state) => state.draft)
  const addOnDrag = useEditorState((state) => state.addOnDrag)
  const caretShown = useEditorState((state) => state.caretShown)
  const rangesShown = useSettings((state) => selectScoreView(state).outOfRange)
  const transposing = printsWritten(draft)
  const ranges = useMemo(
    () =>
      rangesShown
        ? writtenRanges(
            noteRanges(draft),
            transposing ? draft.staves.map((staff) => staff.transposition ?? 0) : [],
          )
        : NO_RANGES,
    [rangesShown, draft, transposing],
  )
  const play = usePlay()
  const gestures = useMemo(
    () => sheetGestures({ store, dispatch, run, openField, onAnchor, play }),
    [store, dispatch, run, openField, onAnchor, play],
  )
  const comments = useComments()
  const chosenComment = useCommentForm((state) => state.chosen)
  const chooseComment = useCommentForm((state) => state.choose)
  const sheetComments = useMemo<SheetComments>(
    () => ({
      list: comments,
      chosen: chosenComment,
      onChoose: (id) => {
        chooseComment(id)
        const comment = comments.find((each) => each.id === id)
        if (comment) dispatch({ type: 'place', tick: comment.at, layer: staffLayer(comment.staff) })
      },
    }),
    [comments, chosenComment, chooseComment, dispatch],
  )
  return (
    <NoteRangesShown value={ranges}>
      <HiddenMarksShown value>
        <ScoreLayoutShown
          layout={draft.layouts.score}
          notation={draft.notation}
          styles={draft.styles}
        >
          <AddOnDragShown value={addOnDrag && caretShown}>
            <CaretShown value={caretShown}>
              <SheetCommentsShown value={sheetComments}>
                <SheetGesturesGiven value={gestures}>
                  <ScoreMenu>
                    <ScoreSheet covered={covered} />
                  </ScoreMenu>
                </SheetGesturesGiven>
              </SheetCommentsShown>
            </CaretShown>
          </AddOnDragShown>
        </ScoreLayoutShown>
      </HiddenMarksShown>
    </NoteRangesShown>
  )
}
