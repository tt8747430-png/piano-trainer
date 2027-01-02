import { APP_BUILD } from '@/shared/config'
import { accepted, requestsTo, storableText, type Backend } from '../supabase'
import { REPORT_MESSAGE_MAX, type ErrorReporter } from './types'

const cut = (text: string, most: number) => storableText(text.slice(0, most))

export function createSupabaseErrorReporter(backend: Backend): ErrorReporter {
  const { ask } = requestsTo(backend)
  return {
    report: ({ message, stack, path, anonymous }) =>
      ask(async (client) => {
        accepted(
          await client.from('error_reports').insert({
            message: cut(message || 'Unknown error', REPORT_MESSAGE_MAX),
            stack: cut(stack, 8000),
            path: cut(path, 500),
            build: cut(APP_BUILD, 100),
            agent: cut(navigator.userAgent, 500),
            ...(anonymous && { user_id: null }),
          }),
        )
      }),
  }
}
