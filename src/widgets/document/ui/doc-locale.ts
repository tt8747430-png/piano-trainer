import { createContext } from 'react'
import type { Locale } from '@/shared/i18n'

export const DocLocale = createContext<Locale>('en')
