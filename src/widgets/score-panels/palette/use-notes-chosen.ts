import { chosenNotes, spellNotesAcross, useEditorState } from '@/features/edit-score'

export const useNotesChosen = (): boolean =>
  useEditorState((state) => chosenNotes(state).length > 0)

export const useNotesToSpell = (): boolean =>
  useEditorState((state) => spellNotesAcross(state).length > 0)
