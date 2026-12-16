import type { ReactNode } from 'react'
import { Context } from './context'
import type { ErrorReports } from './reports'

export function ErrorReportsProvider({
  reports,
  children,
}: {
  reports: ErrorReports
  children: ReactNode
}) {
  return <Context value={reports}>{children}</Context>
}
