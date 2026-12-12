import { createContext } from 'react'
import type { NoteRanges } from '@/shared/lib/notation'

export const NoteRangesShown = createContext<NoteRanges>({})
