import { WORD_BREAK } from '@piano/ui/lib'
import { type NetOptions, netResult, serverError, statusError } from '../network'
import { avatarAddress, toJson, type Json, type Backend, type PianoClient } from '../supabase'
import {
  DESCRIPTION_MAX,
  isPublicLicence,
  isPublicType,
  TAG_MAX,
  TAGS_MAX,
  RATED_MIN,
  type PublicEntry,
  type PublicLibrary,
  type PublicRating,
  type Published,
} from './types'

const ENTRY =
  'id, kind, title, author_id, saves, published_at, meta, flowOpening:body->flows->0->music->lines->0, opening:body->lines->0, sectionOpening:body->sections->0->lines->0, opening_hand'
const LIMIT = 100
const OPENING_HAND_LENGTH = 600

interface EntryRow {
  readonly id: string
  readonly kind: string
  readonly title: string
  readonly author_id: string
  readonly saves: number
  readonly published_at: string
  readonly meta: Json
  readonly flowOpening: Json
  readonly opening: Json
  readonly sectionOpening: Json
  readonly opening_hand: string | null
}

interface Around {
  readonly authors: ReadonlyMap<string, { name: string | null; avatar: string | null }>
  readonly ratings: ReadonlyMap<string, PublicRating>
}

const builtInAvatar = (avatar: string | null) => (avatar && !avatar.includes('/') ? avatar : null)

const text = (value: Json | undefined) => (typeof value === 'string' ? value : undefined)

const wholeBars = (hand: string) =>
  hand.length < OPENING_HAND_LENGTH ? hand : hand.slice(0, Math.max(0, hand.lastIndexOf('|')))

function entryOf(row: EntryRow, { authors, ratings }: Around): PublicEntry {
  const meta =
    typeof row.meta === 'object' && row.meta !== null && !Array.isArray(row.meta) ? row.meta : {}
  const key = text(meta.key)
  const meter = text(meta.meter)
  const rh = text(meta.rh)
  const lh = text(meta.lh)
  const description = text(meta.description)?.trim().slice(0, DESCRIPTION_MAX)
  const composer = text(meta.composer)
    ?.trim()
    .slice(0, TAG_MAX * 4)
  const type = isPublicType(meta.type) ? meta.type : undefined
  const licence = isPublicLicence(meta.licence) ? meta.licence : undefined
  const tags = Array.isArray(meta.tags)
    ? meta.tags
        .flatMap((tag) =>
          typeof tag === 'string' && tag.trim() ? [tag.trim().slice(0, TAG_MAX)] : [],
        )
        .slice(0, TAGS_MAX)
    : []
  const author = authors.get(row.author_id)
  const opening = text(row.flowOpening) ?? text(row.opening) ?? text(row.sectionOpening)
  const openingHand = wholeBars(row.opening_hand ?? '')
  return {
    id: row.id,
    kind: row.kind === 'pattern' ? 'pattern' : 'song',
    title: row.title,
    authorName: author?.name ?? '',
    authorAvatar: builtInAvatar(author?.avatar ?? null),
    saves: row.saves,
    publishedAt: row.published_at,
    rating: ratings.get(row.id) ?? null,
    ...(opening ? { opening } : {}),
    ...(openingHand ? { openingHand } : {}),
    meta: {
      ...(key && { key }),
      ...(meter && { meter }),
      ...(rh && { rh }),
      ...(lh && { lh }),
      ...(description && { description }),
      ...(composer && { composer }),
      ...(type && { type }),
      ...(tags.length > 0 && { tags }),
      ...(licence && { licence }),
    },
  }
}

const likeOf = (word: string) =>
  `"%${word.replace(/[\\%_]/g, (char) => `\\${char}`).replaceAll('"', '\\"')}%"`

export function createSupabasePublicLibrary(
  backend: Backend,
  { online }: NetOptions = {},
): PublicLibrary {
  const ask = <T>(run: (client: PianoClient) => Promise<T>) =>
    netResult(async () => run(await backend()), online ? { online } : {})
  const me = async () => {
    const client = await backend()
    const { data } = await client.auth.getSession()
    const user = data.session?.user
    if (!user) throw statusError('Not signed in', 401)
    return user.id
  }
  const ownSourceOf = async (client: PianoClient, row: EntryRow) => {
    const { data: signed } = await client.auth.getSession()
    if (signed.session?.user.id !== row.author_id) return undefined
    const { data, error, status } = await client
      .from('public_items')
      .select('source_id')
      .eq('id', row.id)
      .maybeSingle()
    if (error) throw serverError(error, status)
    return data?.source_id
  }
  const around = async (client: PianoClient, rows: readonly EntryRow[]): Promise<Around> => {
    if (rows.length === 0) return { authors: new Map(), ratings: new Map() }
    const [authors, ratings] = await Promise.all([
      client
        .from('public_authors')
        .select('id, name, avatar')
        .in('id', [...new Set(rows.map((row) => row.author_id))]),
      client
        .from('public_item_ratings')
        .select('item_id, average, count')
        .in(
          'item_id',
          rows.map((row) => row.id),
        ),
    ])
    if (authors.error) throw serverError(authors.error, authors.status)
    if (ratings.error) throw serverError(ratings.error, ratings.status)
    return {
      authors: new Map(
        authors.data.flatMap((row) =>
          row.id ? [[row.id, { name: row.name, avatar: row.avatar }] as const] : [],
        ),
      ),
      ratings: new Map(
        ratings.data.flatMap((row) =>
          row.item_id && row.average !== null && row.count
            ? [[row.item_id, { average: row.average, count: row.count }] as const]
            : [],
        ),
      ),
    }
  }
  return {
    browse: ({ kind, sort, query, tag }) =>
      ask(async (client) => {
        const filtered = () => {
          let request = client.from('public_items').select(ENTRY).eq('kind', kind)
          if (tag) request = request.contains('meta', { tags: [tag] })
          for (const word of query.split(WORD_BREAK).filter(Boolean))
            request = request.or(
              `title.ilike.${likeOf(word)},meta->>composer.ilike.${likeOf(word)}`,
            )
          return request
        }
        const { data, error, status } = await filtered()
          .order(sort === 'saved' ? 'saves' : 'published_at', { ascending: false })
          .limit(LIMIT)
        if (error) throw serverError(error, status)
        if (sort !== 'rated') {
          const known = await around(client, data)
          return data.map((row) => entryOf(row, known))
        }
        const best = await client
          .from('public_item_ratings')
          .select('item_id')
          .gte('count', RATED_MIN)
          .order('average', { ascending: false })
          .limit(LIMIT)
        if (best.error) throw serverError(best.error, best.status)
        const bestIds = best.data.flatMap((row) => (row.item_id ? [row.item_id] : []))
        const rated =
          bestIds.length === 0
            ? { data: [], error: null, status: 200 }
            : await filtered().in('id', bestIds)
        if (rated.error) throw serverError(rated.error, rated.status)
        const rows = [...rated.data, ...data.filter((row) => !bestIds.includes(row.id))]
        const known = await around(client, rows)
        const score = (row: EntryRow) => {
          const rating = known.ratings.get(row.id)
          return rating && rating.count >= RATED_MIN ? rating.average : -1
        }
        return rows
          .toSorted((a, b) => score(b) - score(a) || b.published_at.localeCompare(a.published_at))
          .slice(0, LIMIT)
          .map((row) => entryOf(row, known))
      }),
    item: (id) =>
      ask(async (client) => {
        const { data, error, status } = await client
          .from('public_items')
          .select(`${ENTRY}, body`)
          .eq('id', id)
          .maybeSingle()
        if (error) throw serverError(error, status)
        if (!data) return null
        const known = await around(client, [data])
        const entry = entryOf(data, known)
        const avatar = await avatarAddress(
          client,
          known.authors.get(data.author_id)?.avatar ?? null,
        )
        const ownSource = await ownSourceOf(client, data)
        return {
          entry: { ...entry, authorAvatar: avatar },
          body: data.body,
          ...(ownSource ? { ownSource } : {}),
        }
      }),
    publish: ({ kind, sourceId, title, authorName, meta, body, version }) =>
      ask(async (client) => {
        const author = await me()
        const fields = {
          title,
          author_name: authorName,
          meta: toJson(meta),
          body: toJson(body),
          version,
        }
        const {
          data: held,
          error: readError,
          status: readStatus,
        } = await client
          .from('public_items')
          .select('id')
          .eq('author_id', author)
          .eq('source_id', sourceId)
          .maybeSingle()
        if (readError) throw serverError(readError, readStatus)
        const { data, error, status } = held
          ? await client.from('public_items').update(fields).eq('id', held.id).select('id').single()
          : await client
              .from('public_items')
              .insert({ ...fields, kind, source_id: sourceId })
              .select('id')
              .single()
        if (error) throw serverError(error, status)
        return { sourceId, id: data.id, version }
      }),
    unpublish: (sourceId) =>
      ask(async (client) => {
        const author = await me()
        const { error, status } = await client
          .from('public_items')
          .delete()
          .eq('author_id', author)
          .eq('source_id', sourceId)
        if (error) throw serverError(error, status)
      }),
    mine: () =>
      ask(async (client) => {
        const author = await me()
        const { data, error, status } = await client
          .from('public_items')
          .select('id, source_id, version')
          .eq('author_id', author)
        if (error) throw serverError(error, status)
        return data.map((row): Published => ({
          sourceId: row.source_id,
          id: row.id,
          version: row.version,
        }))
      }),
    save: (id) =>
      ask(async (client) => {
        const { data, error, status } = await client.rpc('save_public_item', { p_item: id })
        if (error) throw serverError(error, status)
        return data
      }),
    report: (id, reason, note) =>
      ask(async (client) => {
        const { error, status } = await client
          .from('public_reports')
          .upsert(
            { item_id: id, reason, note },
            { onConflict: 'item_id,reporter_id', ignoreDuplicates: true },
          )
        if (error) throw serverError(error, status)
      }),
    rate: (id, stars) =>
      ask(async (client) => {
        const { data, error, status } = await client.rpc('rate_public_item', {
          p_item: id,
          p_stars: stars,
        })
        if (error) throw serverError(error, status)
        const [rating] = data
        if (!rating) throw statusError(`No public item ${id}`, 404)
        return { average: rating.average, count: rating.count }
      }),
    myRating: (id) =>
      ask(async (client) => {
        const { data: session } = await client.auth.getSession()
        if (!session.session) return null
        const { data, error, status } = await client
          .from('public_ratings')
          .select('stars')
          .eq('item_id', id)
          .eq('user_id', session.session.user.id)
          .maybeSingle()
        if (error) throw serverError(error, status)
        return data?.stars ?? null
      }),
  }
}
