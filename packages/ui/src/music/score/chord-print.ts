import { createContext } from 'react'
import { CHORD_PRINT, type ChordPrint } from '@piano/music'

export const ChordPrintStyle = createContext<ChordPrint>(CHORD_PRINT)
