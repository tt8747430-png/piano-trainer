import { chosenNotes } from '@/features/edit-score'
import { useEditorState } from './editor-context'

export const useNotesChosen = (): boolean =>
  useEditorState((state) => chosenNotes(state).length > 0)
