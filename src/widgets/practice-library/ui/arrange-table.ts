import { createContext } from 'react'
import type { TableColumns } from './LibraryTable'

/** On a laptop Edit arranges the table itself (the board's): its columns, read by each place and row. */
export const TableOf = createContext<{ levels: boolean; columns: TableColumns } | null>(null)
