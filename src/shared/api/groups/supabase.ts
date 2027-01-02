import { type NetOptions } from '../network'
import { requestsTo, answered, accepted, storableText, type Backend } from '../supabase'
import type { GroupMember, GroupsPort, LearnerGroup, SharedPlaylist } from './types'

const GROUP =
  'id, name, picture, paint, owner, invite_code, invite_open, learner_group_members(user_id)'

export function createSupabaseGroups(backend: Backend, options?: NetOptions): GroupsPort {
  const { askSignedIn } = requestsTo(backend, options)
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
      askSignedIn(async (client, me) =>
        answered(await client.from('learner_groups').select(GROUP).order('created_at')).map((row) =>
          groupOf(row, me),
        ),
      ),
    members: (groupId) =>
      askSignedIn(async (client, me) =>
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
      askSignedIn(async (client, me) =>
        groupOf(
          answered(
            await client
              .from('learner_groups')
              .insert({ name: storableText(name.trim()) })
              .select(GROUP)
              .single(),
          ),
          me,
        ),
      ),
    rename: (groupId, name) =>
      askSignedIn(async (client) =>
        accepted(
          await client
            .from('learner_groups')
            .update({ name: storableText(name.trim()) })
            .eq('id', groupId),
        ),
      ),
    setInviteOpen: (groupId, open) =>
      askSignedIn(async (client) =>
        accepted(
          await client.from('learner_groups').update({ invite_open: open }).eq('id', groupId),
        ),
      ),
    remove: (groupId) =>
      askSignedIn(async (client) =>
        accepted(await client.from('learner_groups').delete().eq('id', groupId)),
      ),
    leave: (groupId) =>
      askSignedIn(async (client, me) =>
        accepted(
          await client
            .from('learner_group_members')
            .delete()
            .eq('group_id', groupId)
            .eq('user_id', me),
        ),
      ),
    removeMember: (groupId, userId) =>
      askSignedIn(async (client) =>
        accepted(
          await client
            .from('learner_group_members')
            .delete()
            .eq('group_id', groupId)
            .eq('user_id', userId),
        ),
      ),
    invite: (code) =>
      askSignedIn(async (client) => {
        const rows = answered(await client.rpc('learner_group_invite', { p_code: code }))
        return rows[0] ?? null
      }),
    join: (code) =>
      askSignedIn(async (client) =>
        answered(await client.rpc('join_learner_group', { p_code: code })),
      ),
    shared: () =>
      askSignedIn(async (client, me) => {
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
                  .select('group_id, user_id, name')
                  .in('user_id', owners),
              )
        const nameOf = new Map(named.map((row) => [`${row.group_id} ${row.user_id}`, row.name]))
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
          ownerName: nameOf.get(`${row.group_id} ${row.owner}`) ?? '',
          updatedAt: row.updated_at,
        }))
      }),
    share: (groupId, playlist, canEdit) =>
      askSignedIn(async (client) =>
        accepted(
          await client.from('shared_playlists').upsert(
            {
              group_id: groupId,
              playlist_key: playlist.playlistKey,
              name: storableText(playlist.name),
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
      askSignedIn(async (client, me) =>
        accepted(
          await client
            .from('shared_playlists')
            .delete()
            .eq('group_id', groupId)
            .eq('owner', me)
            .eq('playlist_key', playlistKey),
        ),
      ),
    writeSongs: (sharedId, songs) =>
      askSignedIn(async (client) =>
        accepted(
          await client
            .from('shared_playlists')
            .update({ songs: [...songs] })
            .eq('id', sharedId),
        ),
      ),
  }
}
