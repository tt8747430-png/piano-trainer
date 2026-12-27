import type { ReactNode } from 'react'
import { ReportErrorContext } from '@piano/ui/lib'
import { Context } from './context'
import type { ErrorReports } from './reports'

export function ErrorReportsProvider({
  reports,
  children,
}: {
  reports: ErrorReports
  children: ReactNode
}) {
  return (
    <Context value={reports}>
      <ReportErrorContext value={reports.report}>{children}</ReportErrorContext>
    </Context>
  )
}
