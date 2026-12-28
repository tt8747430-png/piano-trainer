import type { TableColumns } from './table-columns'

export const spanOf = (levels: boolean, columns: TableColumns) => (levels || columns.third ? 4 : 3)
