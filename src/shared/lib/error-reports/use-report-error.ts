import { use } from 'react'
import { Context } from './context'
import type { ErrorReports } from './reports'

const nothing = () => undefined
const unsent = () => Promise.resolve({ ok: false, reason: 'failed' } as const)

export function useReportError(): (thrown: unknown, path: string) => void {
  return use(Context)?.report ?? nothing
}

export function useSendFeedback(): ErrorReports['sendFeedback'] {
  return use(Context)?.sendFeedback ?? unsent
}
