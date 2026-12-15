import { createContext } from 'react'
import { CHORD_PRINT, type ChordPrint } from '@/shared/lib/music'

export const ChordPrintStyle = createContext<ChordPrint>(CHORD_PRINT)
