import type { TableColumns } from './PracticeTable'

export const spanOf = (levels: boolean, columns: TableColumns) => (levels || columns.third ? 4 : 3)
