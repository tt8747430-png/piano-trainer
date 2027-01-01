import { Link } from '@tanstack/react-router'
import { useId, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import {
  dateOfDay,
  lastWeek,
  localDay,
  monthOf,
  selectDays,
  selectHistory,
  useProgress,
  type CalendarDay,
} from '@/entities/progress'
import { Button } from '@piano/ui'
import { formatLocale, cn, useLocale } from '@piano/ui/lib'
import { weekdayMark } from '@/shared/lib'
import { historyDayId } from '../model/history-day-id'
import { useToday } from '../model/use-today'

export function PracticeCalendar({
  title,
  span = 'month',
}: {
  title: string
  span?: 'month' | 'week'
}) {
  return span === 'week' ? <Week title={title} /> : <Month title={title} />
}

function Week({ title }: { title: string }) {
  const locale = useLocale()
  const today = useToday()
  const week = lastWeek(useProgress(selectDays), today)
  return (
    <ol aria-label={title} className="grid grid-cols-7 gap-1 text-center">
      {week.map((cell) => (
        <li key={cell.day} className="flex min-w-0 flex-col gap-1">
          <span aria-hidden className="text-xs font-semibold text-muted-foreground">
            {weekdayMark(dateOfDay(cell.day), locale)}
          </span>
          <Day cell={cell} today={today} />
        </li>
      ))}
    </ol>
  )
}

function Day({
  cell,
  today,
  opens = false,
}: {
  cell: CalendarDay
  today: string
  opens?: boolean
}) {
  const { t } = useTranslation('learn')
  const locale = useLocale()
  const long = new Intl.DateTimeFormat(formatLocale(locale), {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })
  const look = cn(
    'mx-auto grid aspect-square w-full max-w-13 place-items-center rounded-control text-sm tabular-nums',
    cell.practised && 'bg-tint-orange-solid/50',
    cell.rested && 'bg-tint-orange',
    cell.today && ['font-semibold', !cell.practised && !cell.rested && 'bg-muted'],
    cell.day > today && 'text-muted-foreground',
  )
  const said = (
    <>
      <span aria-hidden>{dateOfDay(cell.day).getDate()}</span>
      <span className="sr-only">
        {t(
          cell.practised
            ? 'days.practised'
            : cell.rested
              ? 'days.rested'
              : cell.day > today
                ? 'days.ahead'
                : 'days.missed',
          { day: long.format(dateOfDay(cell.day)) },
        )}
      </span>
    </>
  )
  return opens ? (
    <Link to="/profile/history" hash={historyDayId(cell.day)} className={cn(look, 'reacts')}>
      {said}
    </Link>
  ) : (
    <span className={look}>{said}</span>
  )
}

function Month({ title }: { title: string }) {
  const { t } = useTranslation('learn')
  const locale = useLocale()
  const headingId = useId()
  const days = useProgress(selectDays)
  const today = useToday()
  const history = useProgress(selectHistory)
  const played = useMemo(() => new Set(history.map((run) => localDay(new Date(run.at)))), [history])
  const [shift, setShift] = useState(0)
  const weeks = monthOf(days, today, shift)
  const shown = dateOfDay(today)
  shown.setDate(1)
  shown.setMonth(shown.getMonth() + shift)
  const month = new Intl.DateTimeFormat(formatLocale(locale), {
    month: 'long',
    year: 'numeric',
  }).format(shown)
  const weekdays = Array.from({ length: 7 }, (_, i) =>
    weekdayMark(new Date(2026, 0, 5 + i, 12), locale),
  )
  return (
    <section aria-labelledby={headingId} className="card px-3 pt-2 pb-1">
      <h2 id={headingId} className="sr-only">
        {title}
      </h2>
      <div className="mb-2 flex items-center justify-between">
        <Button
          tone="ghost"
          icon={ChevronLeft}
          label={t('days.previous')}
          onClick={() => setShift((n) => n - 1)}
        />
        <p
          aria-live="polite"
          className="large-text:text-[5.2vw] whitespace-nowrap text-lg font-semibold first-letter:uppercase"
        >
          {month}
        </p>
        <Button
          tone="ghost"
          icon={ChevronRight}
          label={t('days.next')}
          disabled={shift === 0}
          onClick={() => setShift((n) => Math.min(0, n + 1))}
        />
      </div>
      <table className="w-full table-fixed border-separate border-spacing-1 text-center">
        <thead>
          <tr>
            {weekdays.map((name, i) => (
              <th
                key={i}
                scope="col"
                aria-hidden
                className="pb-1 text-xs font-semibold text-muted-foreground"
              >
                {name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeks.map((week, w) => (
            <tr key={w}>
              {week.map((cell, d) => (
                <td key={d} className="p-0">
                  {cell ? <Day cell={cell} today={today} opens={played.has(cell.day)} /> : null}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}
