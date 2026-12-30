import type { ProgressState } from './types'

export const DAYS_KEPT = 366

const twoDigits = (n: number) => String(n).padStart(2, '0')

export const localDay = (date: Date): string =>
  `${date.getFullYear()}-${twoDigits(date.getMonth() + 1)}-${twoDigits(date.getDate())}`

export function dateOfDay(day: string, count = 0): Date {
  const [year = 0, month = 1, date = 1] = day.split('-').map(Number)
  return new Date(year, month - 1, date + count, 12)
}

const dayAfter = (day: string, count: number): string => localDay(dateOfDay(day, count))

const isDay = (value: unknown): value is string =>
  typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)

export const keptDays = (days: readonly unknown[]): readonly string[] =>
  [...new Set(days.filter(isDay))].sort().slice(-DAYS_KEPT)

export const withDay = (state: ProgressState, day: string): ProgressState =>
  state.days.includes(day) ? state : { ...state, days: keptDays([...state.days, day]) }

const dayReached = (days: readonly string[], here: string): string => {
  const next = dayAfter(here, 1)
  return days.includes(next) ? next : here
}

const REST_EVERY = 7
export const RESTS_KEPT = 2

export interface Streak {
  readonly count: number
  readonly best: number
  readonly rests: number
  readonly rested: readonly string[]
}

export function streakOf(days: readonly string[], here: string): Streak {
  const today = dayReached(days, here)
  const practised = new Set(days)
  const first = keptDays(days)[0]
  let count = 0
  let best = 0
  let earned = 0
  let rests = 0
  let rested: string[] = []
  for (let day = first; day !== undefined && day <= today; day = dayAfter(day, 1)) {
    if (practised.has(day)) {
      count += 1
      best = Math.max(best, count)
      earned += 1
      if (earned % REST_EVERY === 0) rests = Math.min(RESTS_KEPT, rests + 1)
    } else if (day === today) {
      break
    } else if (rests > 0) {
      rests -= 1
      rested = [...rested, day]
    } else {
      count = 0
      earned = 0
      rested = []
    }
  }
  return { count, best, rests, rested }
}

export const streak = (days: readonly string[], today: string): number =>
  streakOf(days, today).count

export interface CalendarDay {
  readonly day: string
  readonly practised: boolean
  readonly rested: boolean
  readonly today: boolean
}

const marker = (days: readonly string[], today: string) => {
  const practised = new Set(days)
  const rested = new Set(streakOf(days, today).rested)
  return (day: string): CalendarDay => ({
    day,
    practised: practised.has(day),
    rested: rested.has(day),
    today: day === today,
  })
}

export function lastWeek(days: readonly string[], here: string): readonly CalendarDay[] {
  const today = dayReached(days, here)
  const marked = marker(days, today)
  return Array.from({ length: 7 }, (_, i) => marked(dayAfter(today, i - 6)))
}

export function monthOf(
  days: readonly string[],
  here: string,
  shift = 0,
): readonly (readonly (CalendarDay | null)[])[] {
  const today = dayReached(days, here)
  const marked = marker(days, today)
  const first = dateOfDay(today)
  first.setDate(1)
  first.setMonth(first.getMonth() + shift)
  const lead = (first.getDay() + 6) % 7
  const length = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate()
  const cells: (CalendarDay | null)[] = Array.from({ length: lead }, () => null)
  for (let date = 1; date <= length; date += 1) {
    const day = localDay(new Date(first.getFullYear(), first.getMonth(), date, 12))
    cells.push(marked(day))
  }
  while (cells.length % 7 !== 0) cells.push(null)
  return Array.from({ length: cells.length / 7 }, (_, week) => cells.slice(week * 7, week * 7 + 7))
}
