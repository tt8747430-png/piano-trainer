import { useCallback } from 'react'
import { entryById, savedPiece, type CollectionSong } from '@/entities/piece'
import type { NetResult } from '@/shared/api/network'
import { useContentEditing } from '@/shared/lib/content-editing'
import { slug } from '@/shared/lib'
import type { Key, Meter } from '@/shared/lib/music'
import { chartStart, type SongStart } from './make-song'

export interface BuiltInSongDraft extends SongStart {
  readonly title: string
  readonly key: Key
  readonly meter: Meter
  readonly collection: string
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
      const id = slug(name, (taken) => entryById(taken) !== undefined, 'song')
      const song: CollectionSong = {
        id,
        kind: 'song',
        title: name,
        collection,
        ...chartStart(key, meter, start),
      }
      const made = await editing.create('piece', id, {
        body: savedPiece(song),
        meta: { title: name },
      })
      return made.ok ? { ok: true, value: id } : made
    },
    [editing],
  )
}
