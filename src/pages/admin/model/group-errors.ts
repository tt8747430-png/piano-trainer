import type { ErrorEntry } from '@/shared/api/admin'
import { feedbackText } from '@/shared/lib/error-reports'

interface ErrorGroup {
  readonly message: string
  readonly count: number
  readonly places: number
  readonly latest: ErrorEntry
}

export function groupErrors(entries: readonly ErrorEntry[]): readonly ErrorGroup[] {
  const byMessage = new Map<string, ErrorEntry[]>()
  for (const entry of entries)
    byMessage.set(entry.message, [...(byMessage.get(entry.message) ?? []), entry])
  return [...byMessage]
    .map(([message, all]) => {
      const latest = all.reduce((a, b) => (b.at > a.at ? b : a))
      return { message, count: all.length, places: new Set(all.map((e) => e.path)).size, latest }
    })
    .sort((a, b) => b.latest.at.localeCompare(a.latest.at))
}

interface Feedback {
  readonly text: string
  readonly at: string
  readonly path: string
  readonly build: string
}

export const feedbackOf = (entries: readonly ErrorEntry[]): readonly Feedback[] =>
  entries.flatMap(({ message, at, path, build }) => {
    const text = feedbackText(message)
    return text === null ? [] : [{ text, at, path, build }]
  })
