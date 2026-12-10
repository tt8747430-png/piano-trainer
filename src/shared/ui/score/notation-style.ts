import { createContext } from 'react'
import { NOTATION_STYLE, type NotationStyle } from '@/shared/lib/notation'
import type { PageSetup } from './verovio/toolkit'

export const NotationStyleShown = createContext<NotationStyle>(NOTATION_STYLE)

export const MusicFontShown = createContext<PageSetup['font']>('Bravura')
