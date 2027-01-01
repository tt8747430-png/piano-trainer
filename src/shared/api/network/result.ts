export type NetFailure = 'offline' | 'refused' | 'failed'

export type NetResult<T> =
  | { readonly ok: true; readonly value: T }
  | { readonly ok: false; readonly reason: NetFailure; readonly code?: string }

export type NetFailed = Extract<NetResult<never>, { ok: false }>

export const KEY_TAKEN = '23505'

export interface NetOptions {
  readonly online?: () => boolean
}

export interface ServerError {
  readonly message: string
  readonly code?: string
}

const browserOnline = () => navigator.onLine

export const statusError = (message: string, status: number): Error & { status: number } =>
  Object.assign(new Error(message), { status })

export const serverError = (
  error: ServerError,
  status: number,
): Error & { status: number; code: string | undefined } =>
  Object.assign(new Error(`The server answered ${status}: ${error.message}`, { cause: error }), {
    status,
    code: error.code,
  })

const statusOf = (error: unknown): number | undefined =>
  error instanceof Object && 'status' in error && typeof error.status === 'number'
    ? error.status
    : undefined

const codeOf = (error: unknown): string | undefined =>
  error instanceof Object && 'code' in error && typeof error.code === 'string' && error.code !== ''
    ? error.code
    : undefined

function failureOf(error: unknown, online: () => boolean = browserOnline): NetFailed {
  if (!online()) return { ok: false, reason: 'offline' }
  const status = statusOf(error)
  const reason = status !== undefined && status >= 400 && status < 500 ? 'refused' : 'failed'
  const code = codeOf(error)
  return code === undefined ? { ok: false, reason } : { ok: false, reason, code }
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
