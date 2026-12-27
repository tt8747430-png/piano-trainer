import { createContext, useCallback, useContext } from 'react'
import { printedNote, type Key, type NoteSpeller } from '@/shared/lib/music'

export const NoteSpelling = createContext<NoteSpeller>(printedNote)
export const KeyLetters = createContext<NoteSpeller>(printedNote)

export const useNoteSpelling = (): NoteSpeller => useContext(NoteSpelling)

export function useKeyLabel(): (key: Pick<Key, 'tonic' | 'minor'>) => string {
  const letter = useContext(KeyLetters)
  return useCallback((key) => letter(key.tonic) + (key.minor ? 'm' : ''), [letter])
}
