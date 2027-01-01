import { isRecord } from '@/shared/lib'
import {
  LANGUAGES,
  type Catalog,
  type CatalogEntry,
  type Remembered,
} from '@/shared/lib/content-source'
import { serverError, statusError, type NetOptions, type ServerError } from '../network'
import { everyRow, requestsTo, toJson, type Backend, type Json } from '../supabase'
import type { ContentSourcesPort, TextKind } from './types'

export const SOURCE_TABLES_MISSING = 'source-tables-missing'
export const SOURCE_CHANGED = 'source-changed'

const TEXT_KINDS: readonly TextKind[] = ['lesson', 'course', 'journey', 'catalog']
const MISSING_TABLE = new Set(['PGRST205', '42P01'])
const SAVED_ELSEWHERE = 'PT409'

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
  options?: NetOptions,
): ContentSourcesPort {
  const { ask } = requestsTo(backend, options)
  return {
    list: () =>
      ask(async (client) => {
        const items = await everyRow(
          (from, to) =>
            client
              .from('content_items')
              .select('kind, id, meta')
              .in('kind', [...TEXT_KINDS])
              .order('kind')
              .order('id')
              .range(from, to),
          failed,
        )
        const catalogs = await everyRow(
          (from, to) =>
            client
              .from('content_catalogs')
              .select('kind, id, lang, entries')
              .order('kind')
              .order('id')
              .order('lang')
              .range(from, to),
          failed,
        )
        return items.flatMap((row) => {
          const { kind } = row
          if (!isTextKind(kind)) return []
          const own = catalogs.filter((c) => c.kind === kind && c.id === row.id)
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
        const saved = await client.rpc('save_content_source', {
          p_kind: kind,
          p_id: id,
          p_source_md: source,
          p_rev: rev,
          p_catalogs: toJson(catalogs),
        })
        if (saved.error?.code === SAVED_ELSEWHERE) throw changed()
        failed(saved)
        return saved.data ?? 0
      }),
    memory: (lang) =>
      ask(async (client) => {
        const rows = await everyRow(
          (from, to) =>
            client
              .from('content_memory')
              .select('src_hash, src, tgt')
              .eq('lang', lang)
              .order('src_hash')
              .range(from, to),
          failed,
        )
        return rows.map(({ src_hash, src, tgt }): Remembered => ({ srcHash: src_hash, src, tgt }))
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
