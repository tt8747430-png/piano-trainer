import { useMemo } from 'react'
import { useShallow } from 'zustand/react/shallow'
import {
  caretStaves,
  heldNotes,
  selectedStaves,
  selectionSpan,
  useEditorState,
  useScoreEditorContext,
  writtenShift,
} from '@/features/edit-score'
import { midi } from '@piano/music'
import type { Chosen } from './chosen'

export function useChosen(): Chosen {
  const { field, transposing, hidden } = useScoreEditorContext().view
  const draft = useEditorState((state) => state.draft)
  const layer = useEditorState((state) => state.layer)
  const voice = useEditorState((state) => state.voice)
  const caret = useEditorState((state) => state.caret)
  const reached = useEditorState(useShallow(caretStaves))
  const grace = useEditorState((state) => state.grace)
  const range = useEditorState((state) => state.selection)
  const mark = useEditorState((state) => state.mark)
  const moreMarks = useEditorState((state) => state.moreMarks)
  const chordNote = useEditorState(({ draft, layer, chordNote }) =>
    chordNote === null
      ? null
      : midi(chordNote + writtenShift(draft, layer, { transposing, hidden })),
  )
  const notes = useEditorState(useShallow(heldNotes))
  const held = useMemo(
    () =>
      notes.map((note) => ({
        midi: midi(note.midi + writtenShift(draft, layer, { transposing, hidden })),
        from: note.startTick,
        to: note.startTick + note.durationTicks,
      })),
    [notes, draft, layer, transposing, hidden],
  )
  const selection = useMemo(
    () => (range ? { ...selectionSpan(range), staves: selectedStaves(draft, layer, range) } : null),
    [range, draft, layer],
  )
  const marks = useMemo(() => (mark ? [mark, ...moreMarks] : []), [mark, moreMarks])
  return useMemo(
    () => ({
      layer,
      voice,
      caret,
      caretStaves: reached,
      chordNote,
      grace,
      held,
      field,
      selection,
      marks,
    }),
    [layer, voice, caret, reached, chordNote, grace, held, field, selection, marks],
  )
}
