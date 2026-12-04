import { chosenNotes } from '@/features/score-editor'
import { useEditorState } from './editor-context'

export const useNotesChosen = (): boolean =>
  useEditorState((state) => chosenNotes(state).length > 0)
