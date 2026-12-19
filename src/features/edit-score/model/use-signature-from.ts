import { chosenBars } from './form-edits'
import { useEditorState } from './editor-context'

export function useSignatureFrom() {
  const from = useEditorState((state) => chosenBars(state).from)
  return { from, song: from === 0 }
}
