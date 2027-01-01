import { isRecord } from '@/shared/lib'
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

function documentOf({ id, data, deleted }: Row): SyncDocument {
  const fields = typeof data === 'object' && data !== null && !Array.isArray(data) ? data : {}
  const { updatedAt, ...rest } = fields
  return { id, data: rest, updatedAt: typeof updatedAt === 'string' ? updatedAt : '', deleted }
}

const storable = (data: unknown): Json =>
  toJson(data, (_, value) => (typeof value === 'string' ? value.replaceAll('\u0000', '') : value))

const isRow = (value: unknown): value is Row =>
  isRecord(value) &&
  typeof value.id === 'string' &&
  isJson(value.data) &&
  typeof value.deleted === 'boolean'

const rowOf = (document: SyncDocument) => ({
  id: document.id,
  data: storable({ ...document.data, updatedAt: document.updatedAt }),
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
          ...(base ? { base: base.updatedAt, base_deleted: base.deleted } : {}),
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
