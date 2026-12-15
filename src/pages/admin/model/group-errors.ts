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

export interface Feedback {
  readonly text: string
  readonly at: string
  readonly path: string
  readonly build: string
}

export function splitReports(entries: readonly ErrorEntry[]): {
  feedback: readonly Feedback[]
  errors: readonly ErrorEntry[]
} {
  const feedback: Feedback[] = []
  const errors: ErrorEntry[] = []
  for (const entry of entries) {
    const text = feedbackText(entry.message)
    if (text === null) errors.push(entry)
    else feedback.push({ text, at: entry.at, path: entry.path, build: entry.build })
  }
  return { feedback: feedback.sort((a, b) => b.at.localeCompare(a.at)), errors }
}
