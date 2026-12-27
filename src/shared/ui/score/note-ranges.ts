import { createContext } from 'react'
import type { NoteRanges } from '@piano/music/notation'

export const NoteRangesShown = createContext<NoteRanges>({})
