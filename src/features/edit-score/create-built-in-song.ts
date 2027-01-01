import { useCallback } from 'react'
import { entryById, savedPiece, type CollectionSong } from '@/entities/piece'
import type { NetResult } from '@/shared/api/network'
import { useContentEditing } from '@/shared/lib/content-editing'
import type { Key, Meter } from '@piano/music'
import { createNamed } from './create-named'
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
    ({ title, key, meter, collection, ...start }: BuiltInSongDraft): Promise<NetResult<string>> => {
      const name = title.trim()
      return createNamed(editing, {
        kind: 'piece',
        name,
        fallback: 'song',
        taken: (id) => entryById(id) !== undefined,
        draft: (id) => {
          const song: CollectionSong = {
            id,
            kind: 'song',
            title: name,
            collection,
            ...chartStart(key, meter, start),
          }
          return { body: savedPiece(song), meta: { title: name } }
        },
      })
    },
    [editing],
  )
}
