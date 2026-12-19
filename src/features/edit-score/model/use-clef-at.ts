import { chosenBars } from './form-edits'
import { clefAt } from './clefs'
import { useEditorState } from './editor-context'

export function useClefAt() {
  const staff = useEditorState((state) => (state.layer === 'chords' ? null : state.layer))
  const bar = useEditorState((state) => chosenBars(state).from)
  const to = useEditorState((state) => (state.selection ? chosenBars(state).to : undefined))
  const current = useEditorState((state) => (staff ? clefAt(state.draft, bar, staff) : null))
  return { staff, bar, to, current }
}
