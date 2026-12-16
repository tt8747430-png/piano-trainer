import { chosenBars } from '@/features/edit-score'
import { barsOf } from '@/entities/piece'
import { useEditorState } from './editor-context'

export function useSignatureFrom() {
  const from = useEditorState((state) => chosenBars(state).from)
  const section = useEditorState((state) => barsOf(state.draft)[from]?.section ?? 0)
  return { from, section, song: section === 0 }
}
