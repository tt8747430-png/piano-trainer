import { openLook, useEditorState } from '@/features/edit-score'
import type { ChordRoots } from '@piano/music'

export const useChordRoots = (): ChordRoots =>
  useEditorState((state) => openLook(state).chordPrint.roots)
