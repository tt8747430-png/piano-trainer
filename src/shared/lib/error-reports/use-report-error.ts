import { use } from 'react'
import { Context } from './context'

export function useReportError(): (thrown: unknown, path: string) => void {
  return use(Context) ?? (() => undefined)
}
