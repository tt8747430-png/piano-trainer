import { isRecord } from '@/shared/lib'
import { LANGUAGES, type Catalog, type CatalogEntry } from '@/shared/lib/content-source'
import { netResult, serverError, statusError, type NetOptions, type ServerError } from '../network'
import { toJson, type Backend, type Json, type PianoClient } from '../supabase'
import type { ContentSourcesPort, TextKind } from './types'

export const SOURCE_TABLES_MISSING = 'source-tables-missing'
export const SOURCE_CHANGED = 'source-changed'

const TEXT_KINDS: readonly TextKind[] = ['lesson', 'course', 'journey', 'catalog']
const MISSING_TABLE = new Set(['PGRST205', '42P01'])

export const isTextKind = (value: string): value is TextKind =>
  TEXT_KINDS.some((kind) => kind === value)

function entryOf(value: unknown): CatalogEntry | null {
  if (!isRecord(value)) return null
  const { context, src, tgt, state, prev_src } = value
  if (typeof context !== 'string' || typeof src !== 'string' || typeof tgt !== 'string') return null
  if (
    state !== 'translated' &&
    state !== 'fuzzy' &&
    state !== 'untranslated' &&
    state !== 'obsolete'
  )
    return null
  return typeof prev_src === 'string'
    ? { context, src, tgt, state, prev_src }
    : { context, src, tgt, state }
}

function catalogOf(entries: Json): Catalog {
  if (!isRecord(entries)) return {}
  return Object.fromEntries(
    Object.entries(entries).flatMap(([hash, value]) => {
      const entry = entryOf(value)
      return entry ? [[hash, entry]] : []
    }),
  )
}

function failed({ error, status }: { error: ServerError | null; status: number }): void {
  if (!error) return
  if (error.code && MISSING_TABLE.has(error.code))
    throw Object.assign(statusError('The source tables are not set up yet', status), {
      code: SOURCE_TABLES_MISSING,
    })
  throw serverError(error, status)
}

const changed = () =>
  Object.assign(statusError('The source was saved elsewhere since it was opened', 409), {
    code: SOURCE_CHANGED,
  })

export function createSupabaseContentSources(
  backend: Backend,
  { online }: NetOptions = {},
): ContentSourcesPort {
  const ask = <T>(run: (client: PianoClient) => Promise<T>) =>
    netResult(async () => run(await backend()), online ? { online } : {})
  return {
    list: () =>
      ask(async (client) => {
        const items = await client
          .from('content_items')
          .select('kind, id, meta')
          .in('kind', [...TEXT_KINDS])
          .order('kind')
          .order('id')
        failed(items)
        const catalogs = await client.from('content_catalogs').select('kind, id, lang, entries')
        failed(catalogs)
        return (items.data ?? []).flatMap((row) => {
          const { kind } = row
          if (!isTextKind(kind)) return []
          const own = (catalogs.data ?? []).filter((c) => c.kind === kind && c.id === row.id)
          return [
            {
              kind,
              id: row.id,
              title: isRecord(row.meta) ? row.meta.title : undefined,
              catalogs: Object.fromEntries(
                LANGUAGES.flatMap((language) => {
                  const found = own.find((c) => c.lang === language)
                  return found ? [[language, catalogOf(found.entries)]] : []
                }),
              ),
            },
          ]
        })
      }),
    open: (kind, id) =>
      ask(async (client) => {
        const source = await client
          .from('content_sources')
          .select('source_md, rev')
          .eq('kind', kind)
          .eq('id', id)
          .maybeSingle()
        failed(source)
        if (!source.data) return null
        const catalogs = await client
          .from('content_catalogs')
          .select('lang, entries')
          .eq('kind', kind)
          .eq('id', id)
        failed(catalogs)
        const ru = (catalogs.data ?? []).find(({ lang }) => lang === 'ru')
        return {
          source: source.data.source_md,
          rev: source.data.rev,
          catalogs: { ru: ru ? catalogOf(ru.entries) : {} },
        }
      }),
    save: (kind, id, { source, rev, catalogs }) =>
      ask(async (client) => {
        const next = (rev ?? 0) + 1
        if (rev === null) {
          const made = await client
            .from('content_sources')
            .insert({ kind, id, source_md: source, rev: next })
          if (made.error?.code === '23505') throw changed()
          failed(made)
        } else {
          const kept = await client
            .from('content_sources')
            .update({ source_md: source, rev: next, updated_at: new Date().toISOString() })
            .eq('kind', kind)
            .eq('id', id)
            .eq('rev', rev)
            .select('rev')
          failed(kept)
          if ((kept.data ?? []).length === 0) throw changed()
        }
        const written = await client.from('content_catalogs').upsert(
          LANGUAGES.map((lang) => ({
            kind,
            id,
            lang,
            entries: toJson(catalogs[lang]),
            source_rev: next,
            updated_at: new Date().toISOString(),
          })),
        )
        failed(written)
        return next
      }),
    memory: (lang) =>
      ask(async (client) => {
        const read = await client
          .from('content_memory')
          .select('src_hash, src, tgt')
          .eq('lang', lang)
        failed(read)
        return (read.data ?? []).map(({ src_hash, src, tgt }) => ({ srcHash: src_hash, src, tgt }))
      }),
    remember: (lang, entries) =>
      ask(async (client) => {
        if (entries.length === 0) return
        failed(
          await client.from('content_memory').upsert(
            entries.map(({ srcHash, src, tgt }) => ({
              lang,
              src_hash: srcHash,
              src,
              tgt,
              updated_at: new Date().toISOString(),
            })),
          ),
        )
      }),
  }
}
