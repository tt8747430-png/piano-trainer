import { APP_BUILD } from '@/shared/config'
import { netResult, serverError } from '../network'
import type { Backend } from '../supabase'
import { REPORT_MESSAGE_MAX, type ErrorReporter } from './types'

const cut = (text: string, most: number) => text.slice(0, most)

export function createSupabaseErrorReporter(backend: Backend): ErrorReporter {
  return {
    report: ({ message, stack, path, anonymous }) =>
      netResult(async () => {
        const client = await backend()
        const { error, status } = await client.from('error_reports').insert({
          message: cut(message || 'Unknown error', REPORT_MESSAGE_MAX),
          stack: cut(stack, 8000),
          path: cut(path, 500),
          build: cut(APP_BUILD, 100),
          agent: cut(navigator.userAgent, 500),
          ...(anonymous && { user_id: null }),
        })
        if (error) throw serverError(error, status)
      }),
  }
}
