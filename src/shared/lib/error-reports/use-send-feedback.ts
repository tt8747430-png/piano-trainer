import { use } from 'react'
import { Context } from './context'
import type { ErrorReports } from './reports'

const unsent = () => Promise.resolve({ ok: false, reason: 'failed' } as const)

export function useSendFeedback(): ErrorReports['sendFeedback'] {
  return use(Context)?.sendFeedback ?? unsent
}
