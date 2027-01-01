import { isRecord } from '@/shared/lib'
import { FEEDBACK_PREFIX } from '@/shared/lib/error-reports/feedback'
import type { AccountRole } from '../auth'
import { type NetOptions, serverError } from '../network'
import {
  requestsTo,
  answered,
  accepted,
  everyRow,
  signedInId,
  type Json,
  type Backend,
} from '../supabase'
import {
  NEWEST_KEPT,
  type AdminAccount,
  type AdminPort,
  type FeaturesPort,
  type Report,
} from './types'

async function functionError(error: unknown): Promise<Error> {
  const context = error instanceof Object && 'context' in error ? error.context : undefined
  if (!(context instanceof Response))
    return new Error('The admin function answered with no data', { cause: error })
  const answer: unknown = await context.json().catch(() => ({}))
  const said =
    answer instanceof Object && 'error' in answer && typeof answer.error === 'string'
      ? answer.error
      : 'no reason'
  return serverError({ message: said }, context.status)
}

const SONG_ACTS: ReadonlySet<string> = new Set(['hide', 'show', 'dismiss'])

const noted = (detail: Json, key: string): string | null => {
  const said = isRecord(detail) ? detail[key] : null
  return typeof said === 'string' ? said : null
}

export function createSupabaseAdmin(backend: Backend, options?: NetOptions): AdminPort {
  const { ask } = requestsTo(backend, options)
  const invoke = async <T>(body: Record<string, unknown>): Promise<T> => {
    const client = await backend()
    const { data, error } = await client.functions.invoke<T>('admin', { body })
    if (error || data === null) throw await functionError(error)
    return data
  }
  const note = async (action: string, target: string, detail: Json = {}) => {
    const client = await backend()
    const admin = await signedInId(client)
    if (!admin) return
    const { error } = await client
      .from('admin_log')
      .insert({ admin_id: admin, action, target, detail })
    if (error) reportError(new Error(`${action} is not in the admin log: ${error.message}`))
  }
  return {
    accounts: (query) =>
      ask(
        async () =>
          (await invoke<{ accounts: AdminAccount[] }>({ action: 'list-accounts', query })).accounts,
      ),
    setRole: (userId, role: AccountRole) =>
      ask(async () => {
        await invoke({ action: 'set-role', userId, role })
      }),
    groups: () =>
      ask(async (client) => {
        const data = answered(
          await client.from('groups').select('id, name, group_members(user_id)').order('name'),
        )
        return data.map((group) => ({
          id: group.id,
          name: group.name,
          members: group.group_members.map((member) => member.user_id),
        }))
      }),
    createGroup: (name) =>
      ask(async (client) => {
        const data = answered(
          await client.from('groups').insert({ name }).select('id, name').single(),
        )
        await note('create-group', name)
        return { ...data, members: [] }
      }),
    deleteGroup: (id) =>
      ask(async (client) => {
        const data = answered(await client.from('groups').delete().eq('id', id).select('name'))
        await note('delete-group', id, { name: data[0]?.name ?? null })
      }),
    setMember: (groupId, userId, member) =>
      ask(async (client) => {
        accepted(
          member
            ? await client
                .from('group_members')
                .upsert({ group_id: groupId, user_id: userId }, { ignoreDuplicates: true })
            : await client
                .from('group_members')
                .delete()
                .eq('group_id', groupId)
                .eq('user_id', userId),
        )
        await note(member ? 'add-member' : 'remove-member', groupId, { userId })
      }),
    switches: () =>
      ask(async (client) => {
        const data = answered(
          await client.from('feature_switches').select('key, label, state, groups').order('key'),
        )
        return data.map((row) => ({
          key: row.key,
          label: row.label,
          state:
            row.state === 'everyone' || row.state === 'groups' ? row.state : ('nobody' as const),
          groups: row.groups,
        }))
      }),
    createSwitch: (key, label) =>
      ask(async (client) => {
        accepted(
          await client.from('feature_switches').insert({ key, label, state: 'nobody', groups: [] }),
        )
        await note('save-switch', key, { state: 'nobody' })
      }),
    saveSwitch: ({ key, label, state, groups }) =>
      ask(async (client) => {
        accepted(
          await client.from('feature_switches').upsert({ key, label, state, groups: [...groups] }),
        )
        await note('save-switch', key, { state })
      }),
    reports: () =>
      ask(async (client) => {
        const data = answered(
          await client
            .from('public_reports')
            .select(
              'item_id, reporter_id, reason, note, reported_at, public_items(title, author_id, author_name, hidden)',
            )
            .order('reported_at', { ascending: false }),
        )
        return data.flatMap((row): Report[] =>
          row.public_items
            ? [
                {
                  itemId: row.item_id,
                  itemTitle: row.public_items.title,
                  authorId: row.public_items.author_id,
                  authorName: row.public_items.author_name,
                  hidden: row.public_items.hidden,
                  reporterId: row.reporter_id,
                  reason: row.reason,
                  note: row.note,
                  reportedAt: row.reported_at,
                },
              ]
            : [],
        )
      }),
    hide: (itemId, hidden) =>
      ask(async (client) => {
        accepted(await client.rpc('hide_public_item', { p_item: itemId, p_hidden: hidden }))
        await note(hidden ? 'hide' : 'show', itemId)
      }),
    block: (userId) =>
      ask(async (client) => {
        accepted(
          await client
            .from('publish_blocks')
            .upsert({ user_id: userId }, { ignoreDuplicates: true }),
        )
        await note('block', userId)
      }),
    dismiss: (itemId, reporterId) =>
      ask(async (client) => {
        accepted(
          await client
            .from('public_reports')
            .delete()
            .eq('item_id', itemId)
            .eq('reporter_id', reporterId),
        )
        await note('dismiss', itemId, { reporterId })
      }),
    activity: () =>
      ask(async (client) => {
        const data = answered(
          await client
            .from('admin_log')
            .select('at, admin_id, action, target, detail')
            .order('at', { ascending: false })
            .limit(NEWEST_KEPT),
        )
        const songs = data.flatMap(({ action, target }) => (SONG_ACTS.has(action) ? [target] : []))
        const { data: found } =
          songs.length > 0
            ? await client
                .from('public_items')
                .select('id, title')
                .in('id', [...new Set(songs)])
            : { data: [] }
        const titles = new Map(found?.map(({ id, title }) => [id, title]))
        return data.map(({ at, admin_id, action, target, detail }) => ({
          at,
          adminId: admin_id,
          action,
          target,
          name: titles.get(target) ?? noted(detail, 'name'),
          memberId: noted(detail, 'userId'),
        }))
      }),
    errors: () =>
      ask(async (client) => {
        const data = answered(
          await client
            .from('error_reports')
            .select('at, message, stack, path, build')
            .not('message', 'like', `${FEEDBACK_PREFIX}%`)
            .order('at', { ascending: false })
            .limit(NEWEST_KEPT),
        )
        return data
      }),
    errorsSince: (since) =>
      ask(async (client) =>
        everyRow((from, to) =>
          client
            .from('error_reports')
            .select('message')
            .not('message', 'like', `${FEEDBACK_PREFIX}%`)
            .gte('at', since)
            .order('at')
            .order('id')
            .range(from, to),
        ),
      ),
    feedback: () =>
      ask(async (client) =>
        answered(
          await client
            .from('error_reports')
            .select('at, message, stack, path, build')
            .like('message', `${FEEDBACK_PREFIX}%`)
            .order('at', { ascending: false })
            .limit(NEWEST_KEPT),
        ),
      ),
  }
}

export function createSupabaseFeatures(backend: Backend, options?: NetOptions): FeaturesPort {
  const { ask } = requestsTo(backend, options)
  return { mine: () => ask(async (client) => answered(await client.rpc('my_features'))) }
}
