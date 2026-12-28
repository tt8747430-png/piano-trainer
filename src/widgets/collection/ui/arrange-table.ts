import { createContext } from 'react'
import type { TableColumns } from './table-columns'

export const TableOf = createContext<{ levels: boolean; columns: TableColumns } | null>(null)
