import { useMemo } from 'react'
import { useEditorState, useScoreEditorContext } from './editor-context'
import { writtenPitchAt, type WrittenPitch } from './written-pitch'

export function useWrittenPitch(): WrittenPitch {
  const { transposing, hidden } = useScoreEditorContext().view
  const draft = useEditorState((state) => state.draft)
  const caret = useEditorState((state) => state.caret)
  const layer = useEditorState((state) => state.layer)
  return useMemo(
    () => writtenPitchAt(draft, caret, layer, { transposing, hidden }),
    [draft, caret, layer, transposing, hidden],
  )
}
