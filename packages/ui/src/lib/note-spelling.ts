import { createContext, use, useCallback } from 'react'
import { printedNote, type Key, type NoteSpeller } from '@piano/music'

export const NoteSpelling = createContext<NoteSpeller>(printedNote)
export const KeyLetters = createContext<NoteSpeller>(printedNote)

export const useNoteSpelling = (): NoteSpeller => use(NoteSpelling)

export function useKeyLabel(): (key: Pick<Key, 'tonic' | 'minor'>) => string {
  const letter = use(KeyLetters)
  return useCallback((key) => letter(key.tonic) + (key.minor ? 'm' : ''), [letter])
}
