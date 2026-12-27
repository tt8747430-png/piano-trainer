import { netResult, serverError, type NetOptions } from '../network'
import type { Backend, PianoClient } from '../supabase'
import type { ContentItem } from './cache'
import { isContentKind } from './content-kind'
import type { ContentRemote } from './updates'

const ofKnownKind = <R extends { kind: string }>(row: R): row is R & Pick<ContentItem, 'kind'> =>
  isContentKind(row.kind)

export function createSupabaseContentRemote(
  backend: Backend,
  { online }: NetOptions = {},
): ContentRemote {
  const ask = <T>(run: (client: PianoClient) => Promise<T>) =>
    netResult(async () => run(await backend()), online ? { online } : {})
  return {
    versions: () =>
      ask(async (client) => {
        const { data, error, status } = await client
          .from('content_items')
          .select('kind, id, version')
          .eq('status', 'published')
        if (error) throw serverError(error, status)
        return data.filter(ofKnownKind)
      }),
    bodies: (kind, ids) =>
      ask(async (client) => {
        const { data, error, status } = await client
          .from('content_items')
          .select('kind, id, version, body')
          .eq('kind', kind)
          .in('id', [...ids])
        if (error) throw serverError(error, status)
        return data.filter(ofKnownKind)
      }),
  }
}
