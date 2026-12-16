import { use } from 'react'
import { Context } from './context'

const nothing = () => undefined

export function useReportError(): (thrown: unknown, path: string) => void {
  return use(Context)?.report ?? nothing
}

export function useSendFeedback(): (text: string, path: string) => void {
  return use(Context)?.sendFeedback ?? nothing
}
