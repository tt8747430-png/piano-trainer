import { createContext } from 'react'
import type { ErrorReports } from './reports'

export const Context = createContext<ErrorReports | null>(null)
