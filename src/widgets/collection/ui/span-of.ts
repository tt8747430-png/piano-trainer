import type { TableColumns } from './LibraryTable'

export const spanOf = (levels: boolean, columns: TableColumns) => (levels || columns.third ? 4 : 3)
