import { isOneOf } from '@piano/ui/lib'
import { contentHash, isRecord } from '@/shared/lib'
import { KEY_TAKEN, type NetOptions, statusError } from '../network'
import { requestsTo, answered, accepted, everyRow, toJson, type Backend } from '../supabase'
import {
  DRAFT_CHANGED,
  DRAFTED_KINDS,
  followsDraft,
  type ContentEditingPort,
  type PublishedSource,
} from './types'

const isDraftedKind = isOneOf(DRAFTED_KINDS)

const NO_ITEM = '23503'
const DRAFT_MOVED = 'PT412'

const sourceGiven = (given: PublishedSource | undefined) => ({
  ...(given && given.rev !== null ? { p_source_rev: given.rev } : {}),
  ...(given?.text
    ? { p_source_md: given.text.source, p_catalogs: toJson(given.text.catalogs) }
    : {}),
})

const draftChanged = () =>
  Object.assign(statusError('The draft was saved elsewhere since it was opened', 409), {
    code: DRAFT_CHANGED,
  })

export function createSupabaseContentEditing(
  backend: Backend,
  options?: NetOptions,
): ContentEditingPort {
  const { ask } = requestsTo(backend, options)
  return {
    published: (kind, id) =>
      ask(async (client) => {
        const data = answered(
          await client.from('content_items').select('body').eq('kind', kind).eq('id', id).single(),
        )
        return data.body
      }),
    publishedAmong: (kind, ids) =>
      ask(async (client) => {
        const data = answered(
          await client
            .from('content_items')
            .select('id')
            .eq('kind', kind)
            .eq('status', 'published')
            .in('id', ids),
        )
        return data.map((row) => row.id)
      }),
    create: (kind, id, { body, meta }) =>
      ask(async (client) => {
        accepted(
          await client.from('content_items').insert({
            kind,
            id,
            version: 'draft',
            status: 'draft',
            body: toJson(body),
            meta: toJson(meta),
          }),
        )
        const drafted = await client.from('content_drafts').insert({
          kind,
          id,
          body: toJson(body),
          meta: toJson(meta),
        })
        if (drafted.error) await client.from('content_items').delete().eq('kind', kind).eq('id', id)
        accepted(drafted)
      }),
    drafts: () =>
      ask(async (client) => {
        const data = await everyRow((from, to) =>
          client
            .from('content_drafts')
            .select('kind, id, meta, updated_at, content_items(status)')
            .order('updated_at', { ascending: false })
            .order('kind')
            .order('id')
            .range(from, to),
        )
        return data.flatMap((row) =>
          isDraftedKind(row.kind)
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
        const data = answered(
          await client
            .from('content_drafts')
            .select('body, meta, updated_at')
            .eq('kind', kind)
            .eq('id', id)
            .maybeSingle(),
        )
        return data
          ? {
              body: data.body,
              meta: isRecord(data.meta) ? data.meta : {},
              updatedAt: data.updated_at,
            }
          : null
      }),
    saveDraft: (kind, id, { body, meta, updatedAt }, after) =>
      ask(async (client) => {
        const row = { body: toJson(body), meta: toJson(meta), updated_at: updatedAt }
        const followed = answered(
          await client
            .from('content_drafts')
            .update(row)
            .eq('kind', kind)
            .eq('id', id)
            .in('updated_at', [...after, updatedAt])
            .select('id'),
        )
        if (followed.length > 0) return
        const begin = () => client.from('content_drafts').insert({ kind, id, ...row })
        const begun = await begin()
        if (begun.error?.code === KEY_TAKEN) throw draftChanged()
        if (begun.error?.code !== NO_ITEM) return accepted(begun)
        accepted(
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
        accepted(await begin())
      }),
    discardDraft: (kind, id, after) =>
      ask(async (client) => {
        const own = client.from('content_drafts').delete().eq('kind', kind).eq('id', id)
        accepted(await (after ? own.in('updated_at', [...after]) : own))
      }),
    publish: (kind, id, { after, source }) =>
      ask(async (client) => {
        const data = answered(
          await client
            .from('content_drafts')
            .select('body, updated_at')
            .eq('kind', kind)
            .eq('id', id)
            .maybeSingle(),
        )
        if (!data) throw statusError(`No draft of the ${kind} ${id} to publish`, 404)
        if (!followsDraft(data.updated_at, after)) throw draftChanged()
        const version = contentHash(JSON.stringify(data.body))
        const published = await client.rpc('publish_content', {
          p_kind: kind,
          p_id: id,
          p_version: version,
          p_draft_at: data.updated_at,
          ...sourceGiven(source),
        })
        if (published.error?.code === DRAFT_MOVED) throw draftChanged()
        accepted(published)
        return version
      }),
    kept: (kind, id, version) =>
      ask(async (client) => {
        const data = answered(
          await client
            .from('content_versions')
            .select('body')
            .eq('kind', kind)
            .eq('id', id)
            .eq('version', version)
            .single(),
        )
        return data.body
      }),
    versions: (kind, id) =>
      ask(async (client) => {
        const data = answered(
          await client
            .from('content_versions')
            .select('version, published_at')
            .eq('kind', kind)
            .eq('id', id)
            .order('published_at', { ascending: false }),
        )
        return data.map((row) => ({ version: row.version, publishedAt: row.published_at }))
      }),
    restore: (kind, id, version, source) =>
      ask(async (client) => {
        accepted(
          await client.rpc('publish_content', {
            p_kind: kind,
            p_id: id,
            p_version: version,
            p_from_version: version,
            ...sourceGiven(source),
          }),
        )
      }),
    unpublish: (kind, id) =>
      ask(async (client) => {
        const item = answered(
          await client
            .from('content_items')
            .select('body, meta')
            .eq('kind', kind)
            .eq('id', id)
            .single(),
        )
        accepted(
          await client
            .from('content_drafts')
            .upsert(
              { kind, id, body: item.body, meta: item.meta },
              { onConflict: 'kind,id', ignoreDuplicates: true },
            ),
        )
        accepted(
          await client
            .from('content_items')
            .update({ status: 'draft' })
            .eq('kind', kind)
            .eq('id', id),
        )
      }),
    remove: (kind, id) =>
      ask(async (client) => {
        accepted(await client.from('content_items').delete().eq('kind', kind).eq('id', id))
      }),
  }
}
