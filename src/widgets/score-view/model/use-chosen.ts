import { useMemo } from 'react'
import {
  selectedStaves,
  selectionSpan,
  useEditorState,
  useScoreEditorContext,
} from '@/features/edit-score'
import { midi } from '@piano/music'
import type { Chosen } from './chosen'
import { writtenShift } from './sheet-gestures'

export function useChosen(): Chosen {
  const { field } = useScoreEditorContext().view
  const draft = useEditorState((state) => state.draft)
  const layer = useEditorState((state) => state.layer)
  const caret = useEditorState((state) => state.caret)
  const grace = useEditorState((state) => state.grace)
  const range = useEditorState((state) => state.selection)
  const mark = useEditorState((state) => state.mark)
  const moreMarks = useEditorState((state) => state.moreMarks)
  const chordNote = useEditorState(({ draft, layer, chordNote }) =>
    chordNote === null ? null : midi(chordNote + writtenShift(draft, layer)),
  )
  const selection = useMemo(
    () => (range ? { ...selectionSpan(range), staves: selectedStaves(draft, layer, range) } : null),
    [range, draft, layer],
  )
  const marks = useMemo(() => (mark ? [mark, ...moreMarks] : []), [mark, moreMarks])
  return useMemo(
    () => ({ layer, caret, chordNote, grace, field, selection, marks }),
    [layer, caret, chordNote, grace, field, selection, marks],
  )
}
