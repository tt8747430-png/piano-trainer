import { useState, type ReactNode } from 'react'
import type { ErrorReporter } from '@/shared/api/errors'
import { Context } from './context'
import { createErrorReports } from './reports'

export function ErrorReportsProvider({
  reporter,
  sending,
  children,
}: {
  reporter: ErrorReporter
  sending: () => boolean
  children: ReactNode
}) {
  const [reports] = useState(() => createErrorReports(reporter, sending))
  return <Context value={reports}>{children}</Context>
}
