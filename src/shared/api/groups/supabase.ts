import { type NetOptions, netResult, serverError, type ServerError, statusError } from '../network'
import type { Backend, PianoClient } from '../supabase'
import type { GroupMember, GroupsPort, LearnerGroup, SharedPlaylist } from './types'

const answered = <T>({
  data,
  error,
  status,
}: {
  data: T | null
  error: ServerError | null
  status: number
}) => {
  if (error) throw serverError(error, status)
  if (data === null) throw statusError('The server answered with no data', status)
  return data
}
const done = ({ error, status }: { error: ServerError | null; status: number }) => {
  if (error) throw serverError(error, status)
}

const GROUP =
  'id, name, picture, paint, owner, invite_code, invite_open, learner_group_members(user_id)'

export function createSupabaseGroups(backend: Backend, { online }: NetOptions = {}): GroupsPort {
  const ask = <T>(run: (client: PianoClient, me: string) => Promise<T>) =>
    netResult(
      async () => {
        const client = await backend()
        const { data } = await client.auth.getSession()
        const me = data.session?.user.id
        if (!me) throw statusError('Not signed in', 401)
        return run(client, me)
      },
      online ? { online } : {},
    )
  const groupOf = (
    row: {
      id: string
      name: string
      picture: string
      paint: string
      owner: string
      invite_code: string
      invite_open: boolean
      learner_group_members: { user_id: string }[]
    },
    me: string,
  ): LearnerGroup => ({
    id: row.id,
    name: row.name,
    picture: row.picture,
    paint: row.paint,
    mine: row.owner === me,
    inviteCode: row.invite_code,
    inviteOpen: row.invite_open,
    members: row.learner_group_members.length,
  })
  return {
    groups: () =>
      ask(async (client, me) =>
        answered(await client.from('learner_groups').select(GROUP).order('created_at')).map((row) =>
          groupOf(row, me),
        ),
      ),
    members: (groupId) =>
      ask(async (client, me) =>
        answered(
          await client
            .from('learner_group_members')
            .select('user_id, name, role')
            .eq('group_id', groupId)
            .order('joined_at'),
        ).map((row): GroupMember => ({
          userId: row.user_id,
          name: row.name,
          owner: row.role === 'owner',
          me: row.user_id === me,
        })),
      ),
    create: (name) =>
      ask(async (client, me) =>
        groupOf(
          answered(
            await client
              .from('learner_groups')
              .insert({ name: name.trim() })
              .select(GROUP)
              .single(),
          ),
          me,
        ),
      ),
    rename: (groupId, name) =>
      ask(async (client) =>
        done(await client.from('learner_groups').update({ name: name.trim() }).eq('id', groupId)),
      ),
    setInviteOpen: (groupId, open) =>
      ask(async (client) =>
        done(await client.from('learner_groups').update({ invite_open: open }).eq('id', groupId)),
      ),
    remove: (groupId) =>
      ask(async (client) => done(await client.from('learner_groups').delete().eq('id', groupId))),
    leave: (groupId) =>
      ask(async (client, me) =>
        done(
          await client
            .from('learner_group_members')
            .delete()
            .eq('group_id', groupId)
            .eq('user_id', me),
        ),
      ),
    removeMember: (groupId, userId) =>
      ask(async (client) =>
        done(
          await client
            .from('learner_group_members')
            .delete()
            .eq('group_id', groupId)
            .eq('user_id', userId),
        ),
      ),
    invite: (code) =>
      ask(async (client) => {
        const rows = answered(await client.rpc('learner_group_invite', { p_code: code }))
        return rows[0] ?? null
      }),
    join: (code) =>
      ask(async (client) => answered(await client.rpc('join_learner_group', { p_code: code }))),
    shared: () =>
      ask(async (client, me) => {
        const rows = answered(
          await client
            .from('shared_playlists')
            .select(
              'id, group_id, owner, playlist_key, name, picture, paint, can_edit, songs, updated_at',
            )
            .order('updated_at', { ascending: false }),
        )
        const owners = [...new Set(rows.map((row) => row.owner))]
        const named =
          owners.length === 0
            ? []
            : answered(
                await client
                  .from('learner_group_members')
                  .select('user_id, name')
                  .in('user_id', owners),
              )
        const nameOf = new Map(named.map((row) => [row.user_id, row.name]))
        return rows.map((row): SharedPlaylist => ({
          id: row.id,
          groupId: row.group_id,
          playlistKey: row.playlist_key,
          name: row.name,
          picture: row.picture,
          paint: row.paint,
          songs: Array.isArray(row.songs) ? row.songs : [],
          canEdit: row.can_edit,
          mine: row.owner === me,
          ownerName: nameOf.get(row.owner) ?? '',
          updatedAt: row.updated_at,
        }))
      }),
    share: (groupId, playlist, canEdit) =>
      ask(async (client) =>
        done(
          await client.from('shared_playlists').upsert(
            {
              group_id: groupId,
              playlist_key: playlist.playlistKey,
              name: playlist.name,
              picture: playlist.picture,
              paint: playlist.paint,
              songs: [...playlist.songs],
              can_edit: canEdit,
            },
            { onConflict: 'group_id,owner,playlist_key' },
          ),
        ),
      ),
    unshare: (groupId, playlistKey) =>
      ask(async (client, me) =>
        done(
          await client
            .from('shared_playlists')
            .delete()
            .eq('group_id', groupId)
            .eq('owner', me)
            .eq('playlist_key', playlistKey),
        ),
      ),
    writeSongs: (sharedId, songs) =>
      ask(async (client) =>
        done(
          await client
            .from('shared_playlists')
            .update({ songs: [...songs] })
            .eq('id', sharedId),
        ),
      ),
  }
}
