import { useCallback } from 'react'
import { entryById, type MadeSong, type SongCollectionId } from '@/entities/piece'
import type { NetResult } from '@/shared/api/network'
import { useContentEditing } from '@/shared/lib/content-editing'
import { slug } from '@/shared/lib'
import type { Key, Meter } from '@/shared/lib/music'
import { chartStart, type SongStart } from './make-song'

export interface BuiltInSongDraft extends SongStart {
  readonly title: string
  readonly key: Key
  readonly meter: Meter
  readonly collection: SongCollectionId
}

export function useCreateBuiltInSong() {
  const editing = useContentEditing()
  return useCallback(
    async ({
      title,
      key,
      meter,
      collection,
      ...start
    }: BuiltInSongDraft): Promise<NetResult<string>> => {
      const name = title.trim()
      const base = slug(name, [], 'song').replace(/^my-(?=\d+$)/, 'song-my-')
      let id = base
      for (let n = 2; entryById(id); n += 1) id = `${base}-${n}`
      const song: MadeSong = {
        id,
        kind: 'song',
        title: name,
        collection,
        ...chartStart(key, meter, start),
      }
      const made = await editing.create('piece', id, { body: song, meta: { title: name } })
      return made.ok ? { ok: true, value: id } : made
    },
    [editing],
  )
}
