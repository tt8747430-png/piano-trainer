import { createContext } from 'react'
import { NOTATION_STYLE, type NotationStyle } from '@/shared/lib/notation'

export const NotationStyleShown = createContext<NotationStyle>(NOTATION_STYLE)
