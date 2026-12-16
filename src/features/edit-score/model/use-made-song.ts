import { useEffect, useState } from 'react'
import { parseMadeSongDraft, type MadeSong } from '@/entities/piece'
import type { NetFailed } from '@/shared/api/network'
import { useContentEditing } from '@/shared/lib/content-editing'

export type MadeSongLoad =
  | { readonly state: 'loading' }
  | { readonly state: 'failed'; readonly reason: NetFailed['reason'] }
  | { readonly state: 'none' }
  | { readonly state: 'ready'; readonly song: MadeSong }

export function useMadeSong(id: string): MadeSongLoad {
  const editing = useContentEditing()
  const [load, setLoad] = useState<MadeSongLoad>({ state: 'loading' })
  useEffect(() => {
    let current = true
    void editing.draft('piece', id).then((draft) => {
      if (!current) return
      if (!draft.ok) return setLoad({ state: 'failed', reason: draft.reason })
      const song = draft.value ? parseMadeSongDraft(id, draft.value.body) : undefined
      setLoad(song?.ok ? { state: 'ready', song: song.value } : { state: 'none' })
    })
    return () => {
      current = false
    }
  }, [editing, id])
  return load
}
