import { createContext, use } from 'react'

type ReportError = (thrown: unknown, path: string) => void

export const ReportErrorContext = createContext<ReportError>(() => undefined)

export const useReportError = (): ReportError => use(ReportErrorContext)
