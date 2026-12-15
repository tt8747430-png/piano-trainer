import type { ErrorReport, ErrorReporter } from './types'

export function createFakeErrorReporter(): ErrorReporter & {
  readonly sent: readonly ErrorReport[]
} {
  const sent: ErrorReport[] = []
  return { sent, report: (report) => void sent.push(report) }
}
