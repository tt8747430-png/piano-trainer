import type { PianoClient } from './client'

const AVATARS_BUCKET = 'avatars'
const SIGNED_SECONDS = 60 * 60

export const isUploadedAvatar = (avatar: string | null): avatar is string =>
  !!avatar && avatar.includes('/')

export async function avatarAddress(
  client: PianoClient,
  avatar: string | null,
): Promise<string | null> {
  if (!isUploadedAvatar(avatar)) return avatar
  const { data } = await client.storage.from(AVATARS_BUCKET).createSignedUrl(avatar, SIGNED_SECONDS)
  return data?.signedUrl ?? null
}

export const avatarsBucket = (client: PianoClient) => client.storage.from(AVATARS_BUCKET)
