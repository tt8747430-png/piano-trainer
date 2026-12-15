import { contentHash, isRecord } from '@/shared/lib'
import { isContentKind } from '../content'
import { type NetOptions, netResult, statusError } from '../network'
import { toJson, type Backend, type PianoClient } from '../supabase'
import type { ContentEditingPort } from './types'

export function createSupabaseContentEditing(
  backend: Backend,
  { online }: NetOptions = {},
): ContentEditingPort {
  const ask = <T>(run: (client: PianoClient) => Promise<T>) =>
    netResult(async () => run(await backend()), online ? { online } : {})
  const check = ({ error, status }: { error: { message: string } | null; status: number }) => {
    if (error) throw statusError(error.message, status)
  }
  return {
    published: (kind, id) =>
      ask(async (client) => {
        const { data, error, status } = await client
          .from('content_items')
          .select('body')
          .eq('kind', kind)
          .eq('id', id)
          .single()
        if (error) throw statusError(error.message, status)
        return data.body
      }),
    create: (kind, id, { body, meta }) =>
      ask(async (client) => {
        check(
          await client.from('content_items').insert({
            kind,
            id,
            version: 'draft',
            status: 'draft',
            body: toJson(body),
            meta: toJson(meta),
          }),
        )
        check(
          await client.from('content_drafts').insert({
            kind,
            id,
            body: toJson(body),
            meta: toJson(meta),
          }),
        )
      }),
    drafts: () =>
      ask(async (client) => {
        const { data, error, status } = await client
          .from('content_drafts')
          .select('kind, id, meta, updated_at, content_items(status)')
          .order('updated_at', { ascending: false })
        if (error) throw statusError(error.message, status)
        return data.flatMap((row) =>
          isContentKind(row.kind)
            ? [
                {
                  kind: row.kind,
                  id: row.id,
                  title: isRecord(row.meta) ? row.meta.title : undefined,
                  updatedAt: row.updated_at,
                  published: row.content_items?.status === 'published',
                },
              ]
            : [],
        )
      }),
    draft: (kind, id) =>
      ask(async (client) => {
        const { data, error, status } = await client
          .from('content_drafts')
          .select('body, meta, updated_at')
          .eq('kind', kind)
          .eq('id', id)
          .maybeSingle()
        if (error) throw statusError(error.message, status)
        return data
          ? {
              body: data.body,
              meta: isRecord(data.meta) ? data.meta : {},
              updatedAt: data.updated_at,
            }
          : null
      }),
    saveDraft: (kind, id, { body, meta }) =>
      ask(async (client) => {
        const keep = () =>
          client.from('content_drafts').upsert({
            kind,
            id,
            body: toJson(body),
            meta: toJson(meta),
            updated_at: new Date().toISOString(),
          })
        const kept = await keep()
        if (kept.error?.code !== '23503') return check(kept)
        check(
          await client.from('content_items').upsert(
            {
              kind,
              id,
              version: 'draft',
              status: 'draft',
              body: toJson(body),
              meta: toJson(meta),
            },
            { onConflict: 'kind,id', ignoreDuplicates: true },
          ),
        )
        check(await keep())
      }),
    discardDraft: (kind, id) =>
      ask(async (client) => {
        check(await client.from('content_drafts').delete().eq('kind', kind).eq('id', id))
      }),
    publish: (kind, id) =>
      ask(async (client) => {
        const { data, error, status } = await client
          .from('content_drafts')
          .select('body')
          .eq('kind', kind)
          .eq('id', id)
          .maybeSingle()
        if (error) throw statusError(error.message, status)
        if (!data) throw Object.assign(new Error('nothing to publish'), { status: 404 })
        const version = contentHash(JSON.stringify(data.body))
        const published = await client.rpc('publish_content', {
          p_kind: kind,
          p_id: id,
          p_version: version,
        })
        check(published)
        await client.from('content_drafts').delete().eq('kind', kind).eq('id', id)
        return version
      }),
    versions: (kind, id) =>
      ask(async (client) => {
        const { data, error, status } = await client
          .from('content_versions')
          .select('version, published_at')
          .eq('kind', kind)
          .eq('id', id)
          .order('published_at', { ascending: false })
        if (error) throw statusError(error.message, status)
        return data.map((row) => ({ version: row.version, publishedAt: row.published_at }))
      }),
    restore: (kind, id, version) =>
      ask(async (client) => {
        check(
          await client.rpc('publish_content', {
            p_kind: kind,
            p_id: id,
            p_version: version,
            p_from_version: version,
          }),
        )
      }),
    unpublish: (kind, id) =>
      ask(async (client) => {
        const {
          data: item,
          error,
          status,
        } = await client
          .from('content_items')
          .select('body, meta')
          .eq('kind', kind)
          .eq('id', id)
          .single()
        if (error) throw statusError(error.message, status)
        check(
          await client
            .from('content_drafts')
            .upsert(
              { kind, id, body: item.body, meta: item.meta },
              { onConflict: 'kind,id', ignoreDuplicates: true },
            ),
        )
        check(
          await client
            .from('content_items')
            .update({ status: 'draft' })
            .eq('kind', kind)
            .eq('id', id),
        )
      }),
    remove: (kind, id) =>
      ask(async (client) => {
        check(await client.from('content_items').delete().eq('kind', kind).eq('id', id))
      }),
  }
}
