import type { ErrorReporter } from '@/shared/api/errors'
import type { NetResult } from '@/shared/api/network'
import { FEEDBACK_PREFIX } from './feedback'
import { reportOnce } from './report-once'

export interface ErrorReports {
  readonly report: (thrown: unknown, path: string) => void
  readonly sendFeedback: (text: string, path: string) => Promise<NetResult<void>>
}

export function createErrorReports(port: ErrorReporter, sending: () => boolean): ErrorReports {
  const once = reportOnce(port)
  return {
    report: (thrown, path) => {
      if (sending()) once(thrown, path)
    },
    sendFeedback: (text, path) =>
      port.report({ message: `${FEEDBACK_PREFIX}${text}`, stack: '', path, anonymous: true }),
  }
}
