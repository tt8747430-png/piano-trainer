import { SLOT_HOOK, type LocalText } from '@piano/ui/lib'
import { useId } from 'react'
import { LessonText } from './LessonText'

const CELL =
  'px-3 py-2.5 text-start align-top text-pretty first:ps-4 last:pe-4 empty:h-[calc(1lh+--spacing(5))]'

export function LessonTable({ rows }: { rows: readonly (readonly LocalText[])[] }) {
  const place = useId()
  const [head = [], ...body] = rows
  return (
    <div className="card max-w-full overflow-clip">
      <div
        {...SLOT_HOOK.on('table-scroller')}
        data-scroll-restoration-id={place}
        className="scroll-edges-x overflow-x-auto overscroll-x-contain rounded-card focus-visible:-outline-offset-3"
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
    </div>
  )
}
