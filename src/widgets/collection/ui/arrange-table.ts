import { createContext } from 'react'
import type { TableColumns } from './LibraryTable'

export const TableOf = createContext<{ levels: boolean; columns: TableColumns } | null>(null)
