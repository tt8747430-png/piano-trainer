import { chosenNotes, useEditorState } from '@/features/edit-score'

export const useNotesChosen = (): boolean =>
  useEditorState((state) => chosenNotes(state).length > 0)
