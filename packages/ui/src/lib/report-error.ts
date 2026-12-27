import { createContext, use } from 'react'

export type ReportError = (thrown: unknown, path: string) => void

export const ReportErrorContext = createContext<ReportError>(() => undefined)

export const useReportError = (): ReportError => use(ReportErrorContext)
