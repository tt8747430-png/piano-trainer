import { Minus, Plus } from 'lucide-react'
import { use, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import type { LessonBlock } from '@/entities/lesson'
import type { LocalText } from '@/shared/i18n'
import { Button } from '@/shared/ui/primitives/button'
import { Textarea } from '@/shared/ui/primitives/textarea'
import { DocLocale } from './doc-locale'

type Table = Extract<LessonBlock, { kind: 'table' }>

const BLANK: LocalText = { en: '', ru: '' }
const LEAST = { rows: 2, columns: 2 } as const
const MOST = { rows: 30, columns: 6 } as const

function SizeButton({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string
  disabled: boolean
  onClick: () => void
  children: ReactNode
}) {
  return (
    <Button variant="quiet" disabled={disabled} onClick={onClick}>
      {children}
      {label}
    </Button>
  )
}

export function TableFields({
  block,
  onChange,
}: {
  block: Table
  onChange: (block: LessonBlock) => void
}) {
  const { t } = useTranslation('learn')
  const locale = use(DocLocale)
  const { rows } = block
  const columns = Math.max(...rows.map((row) => row.length))
  const write = (next: Table['rows']) => onChange({ ...block, rows: next })
  const setCell = (r: number, c: number, words: string) =>
    write(
      rows.map((row, at) =>
        at === r
          ? row.map((cell, place) => (place === c ? { ...cell, [locale]: words } : cell))
          : row,
      ),
    )
  return (
    <div className="flex flex-col gap-3">
      <div className="card overflow-x-auto overscroll-x-contain">
        <table className="w-full border-collapse">
          <tbody>
            {rows.map((row, r) => (
              <tr key={r} className={r === 0 ? 'bg-muted font-semibold' : 'line-t'}>
                {row.map((cell, c) => (
                  <td key={c} className="min-w-28 p-0 align-top not-first:line-s">
                    <Textarea
                      rows={1}
                      lang={locale}
                      aria-label={t('edit.doc.table.cell', { row: r + 1, column: c + 1 })}
                      placeholder={r === 0 ? t('edit.doc.table.head') : undefined}
                      value={cell[locale]}
                      className="min-h-11 resize-none rounded-none border-0 bg-transparent px-3 py-2.5 text-base shadow-none focus-visible:-outline-offset-2 md:text-base dark:bg-transparent"
                      onKeyDown={(event) => {
                        if (event.key === 'Enter') event.preventDefault()
                      }}
                      onChange={(event) => setCell(r, c, event.target.value.replace(/\n/g, ' '))}
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex flex-wrap gap-2">
        <SizeButton
          label={t('edit.doc.table.row')}
          disabled={rows.length >= MOST.rows}
          onClick={() => write([...rows, Array.from({ length: columns }, () => BLANK)])}
        >
          <Plus aria-hidden />
        </SizeButton>
        <SizeButton
          label={t('edit.doc.table.column')}
          disabled={columns >= MOST.columns}
          onClick={() => write(rows.map((row) => [...row, BLANK]))}
        >
          <Plus aria-hidden />
        </SizeButton>
        <SizeButton
          label={t('edit.doc.table.lastRow')}
          disabled={rows.length <= LEAST.rows}
          onClick={() => write(rows.slice(0, -1))}
        >
          <Minus aria-hidden />
        </SizeButton>
        <SizeButton
          label={t('edit.doc.table.lastColumn')}
          disabled={columns <= LEAST.columns}
          onClick={() => write(rows.map((row) => row.slice(0, columns - 1)))}
        >
          <Minus aria-hidden />
        </SizeButton>
      </div>
    </div>
  )
}
