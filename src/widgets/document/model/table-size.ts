import type { LessonBlock } from '@/entities/lesson'
import { bothLanguages } from '@/shared/i18n'

type Table = Extract<LessonBlock, { kind: 'table' }>

export const TABLE_ROWS = { min: 2, max: 30 } as const
export const TABLE_COLUMNS = { min: 2, max: 6 } as const

export const tableColumns = ({ rows }: Table): number => Math.max(...rows.map((row) => row.length))

export function withTableSize(table: Table, rows: number, columns: number): Table {
  return {
    ...table,
    rows: Array.from({ length: rows }, (_, r) =>
      Array.from({ length: columns }, (_, c) => table.rows[r]?.[c] ?? bothLanguages('')),
    ),
  }
}
