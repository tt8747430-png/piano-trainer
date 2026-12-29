import { isRecord } from '@/shared/lib'
import type { AccountRole } from '../auth'
import { type NetOptions, netResult, serverError, type ServerError } from '../network'
import type { Json, Backend, PianoClient } from '../supabase'
import type { AdminAccount, AdminPort, FeaturesPort, Report } from './types'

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

export function createSupabaseAdmin(backend: Backend, { online }: NetOptions = {}): AdminPort {
  const ask = <T>(run: (client: PianoClient) => Promise<T>) =>
    netResult(async () => run(await backend()), online ? { online } : {})
  const invoke = async <T>(body: Record<string, unknown>): Promise<T> => {
    const client = await backend()
    const { data, error } = await client.functions.invoke<T>('admin', { body })
    if (error || data === null) throw await functionError(error)
    return data
  }
  const note = async (action: string, target: string, detail: Json = {}) => {
    const client = await backend()
    const { data } = await client.auth.getSession()
    const admin = data.session?.user.id
    if (admin) await client.from('admin_log').insert({ admin_id: admin, action, target, detail })
  }
  const check = ({ error, status }: { error: ServerError | null; status: number }) => {
    if (error) throw serverError(error, status)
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
        const { data, error, status } = await client
          .from('groups')
          .select('id, name, group_members(user_id)')
          .order('name')
        if (error) throw serverError(error, status)
        return data.map((group) => ({
          id: group.id,
          name: group.name,
          members: group.group_members.map((member) => member.user_id),
        }))
      }),
    createGroup: (name) =>
      ask(async (client) => {
        const { data, error, status } = await client
          .from('groups')
          .insert({ name })
          .select('id, name')
          .single()
        if (error) throw serverError(error, status)
        await note('create-group', name)
        return { ...data, members: [] }
      }),
    deleteGroup: (id) =>
      ask(async (client) => {
        const { data, error, status } = await client
          .from('groups')
          .delete()
          .eq('id', id)
          .select('name')
        if (error) throw serverError(error, status)
        await note('delete-group', id, { name: data[0]?.name ?? null })
      }),
    setMember: (groupId, userId, member) =>
      ask(async (client) => {
        check(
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
        const { data, error, status } = await client
          .from('feature_switches')
          .select('key, label, state, groups')
          .order('key')
        if (error) throw serverError(error, status)
        return data.map((row) => ({
          key: row.key,
          label: row.label,
          state:
            row.state === 'everyone' || row.state === 'groups' ? row.state : ('nobody' as const),
          groups: row.groups,
        }))
      }),
    saveSwitch: ({ key, label, state, groups }) =>
      ask(async (client) => {
        check(
          await client.from('feature_switches').upsert({ key, label, state, groups: [...groups] }),
        )
        await note('save-switch', key, { state })
      }),
    reports: () =>
      ask(async (client) => {
        const { data, error, status } = await client
          .from('public_reports')
          .select(
            'item_id, reporter_id, reason, note, reported_at, public_items(title, author_id, author_name, hidden)',
          )
          .order('reported_at', { ascending: false })
        if (error) throw serverError(error, status)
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
        check(await client.rpc('hide_public_item', { p_item: itemId, p_hidden: hidden }))
        await note(hidden ? 'hide' : 'show', itemId)
      }),
    block: (userId) =>
      ask(async (client) => {
        check(
          await client
            .from('publish_blocks')
            .upsert({ user_id: userId }, { ignoreDuplicates: true }),
        )
        await note('block', userId)
      }),
    dismiss: (itemId, reporterId) =>
      ask(async (client) => {
        check(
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
        const { data, error, status } = await client
          .from('admin_log')
          .select('at, admin_id, action, target, detail')
          .order('at', { ascending: false })
          .limit(100)
        if (error) throw serverError(error, status)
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
        const { data, error, status } = await client
          .from('error_reports')
          .select('at, message, stack, path, build')
          .order('at', { ascending: false })
          .limit(100)
        if (error) throw serverError(error, status)
        return data
      }),
  }
}

export function createSupabaseFeatures(
  backend: Backend,
  { online }: NetOptions = {},
): FeaturesPort {
  return {
    mine: () =>
      netResult(
        async () => {
          const client = await backend()
          const { data, error, status } = await client.rpc('my_features')
          if (error) throw serverError(error, status)
          return data
        },
        online ? { online } : {},
      ),
  }
}
