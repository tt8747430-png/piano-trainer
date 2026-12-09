import { createContext, useContext } from 'react'
import { printedNote, type NoteSpeller } from '@/shared/lib/music'

export const NoteSpelling = createContext<NoteSpeller>(printedNote)

export const useNoteSpelling = (): NoteSpeller => useContext(NoteSpelling)
