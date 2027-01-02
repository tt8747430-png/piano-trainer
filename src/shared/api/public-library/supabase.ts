import { WORD_BREAK } from '@piano/ui/lib'
import { TAG_MAX, tagsOf } from '@/shared/lib'
import { KEY_TAKEN, type NetOptions, statusError } from '../network'
import {
  requestsTo,
  answered,
  accepted,
  signedInId,
  avatarAddress,
  toJson,
  type Json,
  type Backend,
  type PianoClient,
  storableText,
} from '../supabase'
import {
  DESCRIPTION_MAX,
  isPublicLicence,
  isPublicType,
  BROWSED_MOST,
  TAGS_MAX,
  RATED_MIN,
  type PublicEntry,
  type PublicLibrary,
  type PublicRating,
  type Published,
} from './types'

const ENTRY =
  'id, kind, title, author_id, saves, published_at, meta, flowOpening:body->flows->0->music->lines->0, opening:body->lines->0, sectionOpening:body->sections->0->lines->0, opening_hand'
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
  const tags = Array.isArray(meta.tags) ? tagsOf(meta.tags, TAGS_MAX) : []
  const author = authors.get(row.author_id)
  const opening = text(row.flowOpening) ?? text(row.opening) ?? text(row.sectionOpening)
  const openingHand = wholeBars(row.opening_hand ?? '')
  return {
    id: row.id,
    kind: row.kind === 'pattern' ? 'pattern' : 'song',
    title: row.title,
    authorId: row.author_id,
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

const escaped = (text: string, signs: RegExp) => text.replace(signs, (sign) => `\\${sign}`)

const likeOf = (word: string) => `"${escaped(`%${escaped(word, /[\\%_]/g)}%`, /[\\"]/g)}"`

export function createSupabasePublicLibrary(backend: Backend, options?: NetOptions): PublicLibrary {
  const { ask, askSignedIn } = requestsTo(backend, options)
  const ownSourceOf = async (client: PianoClient, row: EntryRow) => {
    if ((await signedInId(client)) !== row.author_id) return undefined
    const data = answered(
      await client.from('public_items').select('source_id').eq('id', row.id).maybeSingle(),
    )
    return data?.source_id
  }
  const around = async (client: PianoClient, rows: readonly EntryRow[]): Promise<Around> => {
    if (rows.length === 0) return { authors: new Map(), ratings: new Map() }
    const [authorRows, ratingRows] = await Promise.all([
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
    return {
      authors: new Map(
        answered(authorRows).flatMap((row) =>
          row.id ? [[row.id, { name: row.name, avatar: row.avatar }] as const] : [],
        ),
      ),
      ratings: new Map(
        answered(ratingRows).flatMap((row) =>
          row.item_id && row.average !== null && row.count
            ? [[row.item_id, { average: row.average, count: row.count }] as const]
            : [],
        ),
      ),
    }
  }
  return {
    browse: ({ kind, sort, query, tag, author }) =>
      ask(async (client) => {
        const filtered = () => {
          let request = client.from('public_items').select(ENTRY).eq('kind', kind)
          if (author) request = request.eq('author_id', author)
          if (tag) request = request.contains('meta', { tags: [tag] })
          for (const word of query.split(WORD_BREAK).filter(Boolean))
            request = request.or(
              `title.ilike.${likeOf(word)},meta->>composer.ilike.${likeOf(word)}`,
            )
          return request
        }
        const data = answered(
          await filtered()
            .order(sort === 'saved' ? 'saves' : 'published_at', { ascending: false })
            .limit(BROWSED_MOST),
        )
        if (sort !== 'rated') {
          const known = await around(client, data)
          return data.map((row) => entryOf(row, known))
        }
        const best = answered(
          await client
            .from('public_item_ratings')
            .select('item_id')
            .gte('count', RATED_MIN)
            .order('average', { ascending: false })
            .limit(BROWSED_MOST),
        )
        const bestIds = best.flatMap((row) => (row.item_id ? [row.item_id] : []))
        const rated = bestIds.length === 0 ? [] : answered(await filtered().in('id', bestIds))
        const rows = [...rated, ...data.filter((row) => !bestIds.includes(row.id))]
        const known = await around(client, rows)
        const score = (row: EntryRow) => {
          const rating = known.ratings.get(row.id)
          return rating && rating.count >= RATED_MIN ? rating.average : -1
        }
        return rows
          .toSorted((a, b) => score(b) - score(a) || b.published_at.localeCompare(a.published_at))
          .slice(0, BROWSED_MOST)
          .map((row) => entryOf(row, known))
      }),
    item: (id) =>
      ask(async (client) => {
        const data = answered(
          await client.from('public_items').select(`${ENTRY}, body`).eq('id', id).maybeSingle(),
        )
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
      askSignedIn(async (client, me) => {
        const fields = {
          title: storableText(title),
          author_name: storableText(authorName),
          meta: toJson(meta),
          body: toJson(body),
          version,
        }
        const held = answered(
          await client
            .from('public_items')
            .select('id')
            .eq('author_id', me)
            .eq('source_id', sourceId)
            .maybeSingle(),
        )
        const data = answered(
          held
            ? await client
                .from('public_items')
                .update(fields)
                .eq('id', held.id)
                .select('id, hidden')
                .single()
            : await client
                .from('public_items')
                .insert({ ...fields, kind, source_id: sourceId })
                .select('id, hidden')
                .single(),
        )
        return { sourceId, id: data.id, version, hidden: data.hidden }
      }),
    unpublish: (sourceId) =>
      askSignedIn(async (client, me) => {
        accepted(
          await client.from('public_items').delete().eq('author_id', me).eq('source_id', sourceId),
        )
      }),
    mine: () =>
      askSignedIn(async (client, me) => {
        const data = answered(
          await client
            .from('public_items')
            .select('id, source_id, version, hidden')
            .eq('author_id', me),
        )
        return data.map((row): Published => ({
          sourceId: row.source_id,
          id: row.id,
          version: row.version,
          hidden: row.hidden,
        }))
      }),
    save: (id) =>
      ask(async (client) => {
        const data = answered(await client.rpc('save_public_item', { p_item: id }))
        return data
      }),
    report: (id, reason, note) =>
      ask(async (client) => {
        const response = await client.from('public_reports').insert({
          item_id: id,
          reason,
          note: storableText(note),
        })
        if (response.error?.code === KEY_TAKEN) return 'already'
        accepted(response)
        return 'sent'
      }),
    rate: (id, stars) =>
      ask(async (client) => {
        const data = answered(
          await client.rpc('rate_public_item', {
            p_item: id,
            p_stars: stars,
          }),
        )
        const [rating] = data
        if (!rating) throw statusError(`No public item ${id}`, 404)
        return { average: rating.average, count: rating.count }
      }),
    myRating: (id) =>
      ask(async (client) => {
        const me = await signedInId(client)
        if (me === null) return null
        const data = answered(
          await client
            .from('public_ratings')
            .select('stars')
            .eq('item_id', id)
            .eq('user_id', me)
            .maybeSingle(),
        )
        return data?.stars ?? null
      }),
  }
}
