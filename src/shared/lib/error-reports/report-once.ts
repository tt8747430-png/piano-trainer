import type { ErrorReporter } from '@/shared/api/errors'

const REPORTS_A_RUN = 10

function readThrown(thrown: unknown): { message: string; stack: string } {
  if (thrown instanceof Error) return { message: thrown.message, stack: thrown.stack ?? '' }
  return { message: String(thrown), stack: '' }
}

const NOTICES = [/^ResizeObserver loop /, /^Script error\.?$/]

export function reportOnce(port: ErrorReporter): (thrown: unknown, path: string) => void {
  const seen = new Set<string>()
  return (thrown, path) => {
    const { message, stack } = readThrown(thrown)
    if (NOTICES.some((notice) => notice.test(message))) return
    if (seen.has(message) || seen.size >= REPORTS_A_RUN) return
    seen.add(message)
    void port.report({ message, stack, path, anonymous: false })
  }
}
