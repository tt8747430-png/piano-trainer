import type { NetResult } from '../network'

export const REPORT_MESSAGE_MAX = 1000

interface ErrorReport {
  readonly message: string
  readonly stack: string
  readonly path: string
  readonly anonymous: boolean
}

export interface ErrorReporter {
  report(report: ErrorReport): Promise<NetResult<void>>
}
