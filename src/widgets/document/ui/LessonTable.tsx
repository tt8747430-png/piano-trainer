import { useId } from 'react'
import type { LocalText } from '@/shared/i18n'
import { LessonText } from './LessonText'

const CELL = 'px-3 py-2.5 text-start align-top text-pretty first:ps-4 last:pe-4'

export function LessonTable({ rows }: { rows: readonly (readonly LocalText[])[] }) {
  const place = useId()
  const [head = [], ...body] = rows
  return (
    <div
      data-scroll-restoration-id={place}
      className="card max-w-full overflow-x-auto overscroll-x-contain"
    >
      <table className="w-full border-collapse text-base">
        <thead>
          <tr className="bg-muted">
            {head.map((cell, at) => (
              <th key={at} scope="col" className={`${CELL} font-semibold`}>
                <LessonText text={cell} />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {body.map((row, r) => (
            <tr key={r} className="line-t">
              {row.map((cell, at) => (
                <td key={at} className={CELL}>
                  <LessonText text={cell} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
