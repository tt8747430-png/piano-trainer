import { type NetOptions } from '../network'
import { requestsTo, answered, everyRow, type Backend } from '../supabase'
import type { ContentItem } from './cache'
import { isContentKind } from './content-kind'
import type { ContentRemote } from './updates'

const ofKnownKind = <R extends { kind: string }>(row: R): row is R & Pick<ContentItem, 'kind'> =>
  isContentKind(row.kind)

export function createSupabaseContentRemote(backend: Backend, options?: NetOptions): ContentRemote {
  const { ask } = requestsTo(backend, options)
  return {
    versions: () =>
      ask(async (client) => {
        const rows = await everyRow((from, to) =>
          client
            .from('content_items')
            .select('kind, id, version')
            .eq('status', 'published')
            .order('kind')
            .order('id')
            .range(from, to),
        )
        return rows.filter(ofKnownKind)
      }),
    bodies: (kind, ids) =>
      ask(async (client) => {
        const data = answered(
          await client
            .from('content_items')
            .select('kind, id, version, body')
            .eq('kind', kind)
            .in('id', [...ids]),
        )
        return data.filter(ofKnownKind)
      }),
  }
}
