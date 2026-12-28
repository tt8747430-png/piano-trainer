import { createContext } from 'react'
import type { TableColumns } from './PracticeTable'

export const TableOf = createContext<{ levels: boolean; columns: TableColumns } | null>(null)
