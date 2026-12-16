import { type NetOptions, netResult, statusError } from '../network'
import {
  avatarAddress,
  avatarsBucket,
  isUploadedAvatar,
  type Backend,
  type PianoClient,
} from '../supabase'
import type { LearnerProfile, ProfilePort } from './types'
import { FILE_FORMATS, fileNamed } from '@/shared/lib'

const FIELDS = 'name, handle, bio, avatar, public, created_at'

interface Row {
  readonly name: string
  readonly handle: string | null
  readonly bio: string
  readonly avatar: string | null
  readonly public: boolean
  readonly created_at: string
}

export function createSupabaseProfile(backend: Backend, { online }: NetOptions = {}): ProfilePort {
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
  const profileOf = async (client: PianoClient, row: Row): Promise<LearnerProfile> => {
    const avatar = await avatarAddress(client, row.avatar)
    return {
      name: row.name,
      handle: row.handle,
      bio: row.bio,
      avatar,
      public: row.public,
      joined: row.created_at,
    }
  }
  const write = async (client: PianoClient, me: string, patch: Partial<Row>) => {
    const { data, error, status } = await client
      .from('learner_profiles')
      .update(patch)
      .eq('id', me)
      .select(FIELDS)
      .single()
    if (error) throw statusError(error.message, status)
    return profileOf(client, data)
  }
  return {
    read: () =>
      ask(async (client, me) => {
        const { data, error, status } = await client
          .from('learner_profiles')
          .select(FIELDS)
          .eq('id', me)
          .single()
        if (error) throw statusError(error.message, status)
        return profileOf(client, data)
      }),
    save: (patch) =>
      ask((client, me) =>
        write(
          client,
          me,
          patch.avatar !== undefined && patch.avatar !== null && isUploadedAvatar(patch.avatar)
            ? { ...patch, avatar: undefined }
            : patch,
        ),
      ),
    handleAvailable: (handle) =>
      ask(async (client) => {
        const { data, error, status } = await client.rpc('handle_available', { wanted: handle })
        if (error) throw statusError(error.message, status)
        return data
      }),
    uploadAvatar: (picture) =>
      ask(async (client, me) => {
        const path = `${me}/${fileNamed(`avatar-${Date.now()}`, FILE_FORMATS.webp)}`
        const { error } = await avatarsBucket(client).upload(path, picture, {
          contentType: picture.type || FILE_FORMATS.webp.type,
          upsert: true,
        })
        if (error) throw statusError(error.message, 400)
        return write(client, me, { avatar: path })
      }),
    removeAvatar: () => ask((client, me) => write(client, me, { avatar: null })),
  }
}
