import { useEffect, useState } from 'react'
import { readsAsMadeSong, type MadeSong } from '@/entities/piece'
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
      const body = draft.value?.body
      setLoad(readsAsMadeSong(id, body) ? { state: 'ready', song: body } : { state: 'none' })
    })
    return () => {
      current = false
    }
  }, [editing, id])
  return load
}
