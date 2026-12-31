import { useEditorState } from '@/features/edit-score'
import { fullLayout } from '@/entities/piece'
import type { ChordRoots } from '@piano/music'

export const useChordRoots = (): ChordRoots =>
  useEditorState((state) => fullLayout(state.draft.layouts.score).chordPrint.roots)
