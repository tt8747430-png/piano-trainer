import { isRecord } from '@/shared/lib'
import {
  netResult,
  serverError,
  statusError,
  type NetOptions,
  type NetResult,
  type ServerError,
} from '../network'
import type { Backend } from './backend'
import type { PianoClient } from './client'

interface Response {
  readonly data: unknown
  readonly error: ServerError | null
  readonly status: number
}

interface Requests {
  ask<T>(run: (client: PianoClient) => Promise<T>): Promise<NetResult<T>>
  askSignedIn<T>(run: (client: PianoClient, me: string) => Promise<T>): Promise<NetResult<T>>
}

export function answered<R extends Response>(response: R): Extract<R, { error: null }>['data'] {
  if (response.error) throw serverError(response.error, response.status)
  return response.data
}

async function functionError(name: string, error: unknown): Promise<Error> {
  const context = error instanceof Object && 'context' in error ? error.context : undefined
  if (!(context instanceof globalThis.Response))
    return new Error(`The ${name} function answered with no data`, { cause: error })
  const answer: unknown = await context.json().catch(() => null)
  const said = isRecord(answer) && typeof answer.error === 'string' ? answer.error : 'no reason'
  return serverError({ message: said }, context.status)
}

export async function invoked<T>(
  client: PianoClient,
  name: string,
  body: Record<string, unknown> = {},
): Promise<T> {
  const { data, error } = await client.functions.invoke<T>(name, { body })
  if (error || data === null) throw await functionError(name, error)
  return data
}

const PAGE = 1000

interface Page<Row> {
  readonly data: readonly Row[] | null
  readonly error: ServerError | null
  readonly status: number
}

export async function everyRow<Row>(
  page: (from: number, to: number) => PromiseLike<Page<Row>>,
  check: (response: Page<Row>) => void = accepted,
): Promise<readonly Row[]> {
  const rows: Row[] = []
  for (;;) {
    const response = await page(rows.length, rows.length + PAGE - 1)
    check(response)
    const more = response.data ?? []
    rows.push(...more)
    if (more.length < PAGE) return rows
  }
}

export function accepted(response: Response): void {
  answered(response)
}

export async function signedInId(client: PianoClient): Promise<string | null> {
  const { data } = await client.auth.getSession()
  return data.session?.user.id ?? null
}

export function requestsTo(backend: Backend, { online }: NetOptions = {}): Requests {
  const ask: Requests['ask'] = (run) =>
    netResult(async () => run(await backend()), online ? { online } : {})
  return {
    ask,
    askSignedIn: (run) =>
      ask(async (client) => {
        const me = await signedInId(client)
        if (me === null) throw statusError('Not signed in', 401)
        return run(client, me)
      }),
  }
}
