import { isRecord, recordOf } from '@/shared/lib'
import type { SyncDocument } from '@/shared/lib/sync'
import { type NetOptions } from '../network'
import {
  requestsTo,
  answered,
  isJson,
  toJson,
  type Backend,
  type DocumentTableName,
  type Json,
} from '../supabase'
import { STATE_ID, type CloudSync } from './types'

interface Row {
  readonly id: string
  readonly data: Json
  readonly deleted: boolean
}

const trailOf = (value: unknown): Record<string, number> =>
  Object.fromEntries(
    Object.entries(recordOf(value)).filter(
      (mark): mark is [string, number] => typeof mark[1] === 'number',
    ),
  )

function documentOf({ id, data, deleted }: Row): SyncDocument {
  const { updatedAt, _trail, ...rest } = recordOf(data)
  return {
    id,
    data: rest,
    updatedAt: typeof updatedAt === 'string' ? updatedAt : '',
    deleted,
    trail: trailOf(_trail),
  }
}

const isRow = (value: unknown): value is Row =>
  isRecord(value) &&
  typeof value.id === 'string' &&
  isJson(value.data) &&
  typeof value.deleted === 'boolean'

const rowOf = (document: SyncDocument) => ({
  id: document.id,
  data: toJson({
    ...document.data,
    updatedAt: document.updatedAt,
    _trail: document.trail ?? {},
  }),
  deleted: document.deleted,
})

export function createSupabaseCloud(backend: Backend, options?: NetOptions): CloudSync {
  const { ask } = requestsTo(backend, options)
  return {
    fetch: (table: DocumentTableName) =>
      ask(async (client) => {
        const data = answered(
          await client.from(table).select('id, data, deleted').eq('id', STATE_ID).maybeSingle(),
        )
        return data ? documentOf(data) : null
      }),
    push: (table, document, base) =>
      ask(async (client) => {
        const row = {
          ...rowOf(document),
          base: base?.updatedAt ?? null,
          base_deleted: base?.deleted ?? false,
        }
        const data = answered(
          await client.rpc('push_documents', {
            p_table: table,
            p_rows: [row],
          }),
        )
        const [refused] = Array.isArray(data) ? data : []
        return isRow(refused) ? documentOf(refused) : null
      }),
  }
}
