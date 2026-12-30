import { useEffect, useState } from 'react'
import { parseCollectionSongDraft, type CollectionSong } from '@/entities/piece'
import type { NetFailed } from '@/shared/api/network'
import { useBackOnline } from '@/shared/lib'
import { useContentEditing } from '@/shared/lib/content-editing'

export type CollectionSongDraftLoad =
  | { readonly state: 'loading' }
  | { readonly state: 'failed'; readonly reason: NetFailed['reason'] }
  | { readonly state: 'none' }
  | { readonly state: 'ready'; readonly song: CollectionSong }

export function useCollectionSongDraft(id: string): {
  load: CollectionSongDraftLoad
  retry: () => void
} {
  const editing = useContentEditing()
  const [load, setLoad] = useState<CollectionSongDraftLoad>({ state: 'loading' })
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    let current = true
    void editing.draft('piece', id).then((draft) => {
      if (!current) return
      if (!draft.ok) return setLoad({ state: 'failed', reason: draft.reason })
      const song = draft.value ? parseCollectionSongDraft(id, draft.value.body) : undefined
      setLoad(song?.ok ? { state: 'ready', song: song.value } : { state: 'none' })
    })
    return () => {
      current = false
    }
  }, [editing, id, attempt])
  const retry = () => {
    setLoad({ state: 'loading' })
    setAttempt((count) => count + 1)
  }
  useBackOnline(load.state === 'failed' && load.reason === 'offline', retry)
  return { load, retry }
}
