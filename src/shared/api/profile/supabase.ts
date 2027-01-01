import { type NetOptions, serverError } from '../network'
import {
  requestsTo,
  answered,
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

export function createSupabaseProfile(backend: Backend, options?: NetOptions): ProfilePort {
  const { askSignedIn } = requestsTo(backend, options)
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
    const data = answered(
      await client.from('learner_profiles').update(patch).eq('id', me).select(FIELDS).single(),
    )
    return profileOf(client, data)
  }
  return {
    read: () =>
      askSignedIn(async (client, me) => {
        const data = answered(
          await client.from('learner_profiles').select(FIELDS).eq('id', me).single(),
        )
        return profileOf(client, data)
      }),
    save: (patch) =>
      askSignedIn((client, me) =>
        write(
          client,
          me,
          patch.avatar !== undefined && patch.avatar !== null && isUploadedAvatar(patch.avatar)
            ? { ...patch, avatar: undefined }
            : patch,
        ),
      ),
    handleAvailable: (handle) =>
      askSignedIn(async (client) => {
        const data = answered(await client.rpc('handle_available', { wanted: handle }))
        return data
      }),
    uploadAvatar: (picture) =>
      askSignedIn(async (client, me) => {
        const path = `${me}/${fileNamed(`avatar-${Date.now()}`, FILE_FORMATS.webp)}`
        const { error } = await avatarsBucket(client).upload(path, picture, {
          contentType: picture.type || FILE_FORMATS.webp.type,
          upsert: true,
        })
        if (error) throw serverError(error, 400)
        return write(client, me, { avatar: path })
      }),
    removeAvatar: () => askSignedIn((client, me) => write(client, me, { avatar: null })),
  }
}
