export type NetFailure = 'offline' | 'refused' | 'failed'

export type NetResult<T> =
  | { readonly ok: true; readonly value: T }
  | { readonly ok: false; readonly reason: NetFailure; readonly detail?: string }

export type NetFailed = Extract<NetResult<never>, { ok: false }>

export interface NetOptions {
  readonly online?: () => boolean
}

const browserOnline = () => navigator.onLine

export const statusError = (message: string, status: number): Error & { status: number } =>
  Object.assign(new Error(message), { status })

const statusOf = (error: unknown): number | undefined =>
  error instanceof Object && 'status' in error && typeof error.status === 'number'
    ? error.status
    : undefined

export function failureOf(error: unknown, online: () => boolean = browserOnline): NetFailed {
  if (!online()) return { ok: false, reason: 'offline' }
  const status = statusOf(error)
  const reason = status !== undefined && status >= 400 && status < 500 ? 'refused' : 'failed'
  return error instanceof Error
    ? { ok: false, reason, detail: error.message }
    : { ok: false, reason }
}

export async function netResult<T>(
  run: () => Promise<T>,
  { online = browserOnline }: NetOptions = {},
): Promise<NetResult<T>> {
  if (!online()) return { ok: false, reason: 'offline' }
  try {
    return { ok: true, value: await run() }
  } catch (error) {
    return failureOf(error, online)
  }
}
