import { useEffect, useState } from 'react'
import type { NetFailure } from '@/shared/api/network'
import type { PublicEntry, PublicKind, PublicSort } from '@/shared/api/public-library'
import { useOnline } from '@/shared/lib'
import { usePublicLibrary } from '@/shared/lib/public-library'
import { browseForgiving } from './browse-forgiving'
import { EXPLORE_TAGS, type ExploreCategory } from './explore-view'

export type Browse =
  | { readonly kind: 'loading' }
  | { readonly kind: 'found'; readonly entries: readonly PublicEntry[] }
  | { readonly kind: 'failed'; readonly reason: NetFailure }

interface BrowseAsk {
  readonly cat: ExploreCategory
  readonly sort: PublicSort
  readonly q: string
}

const SETTLE_MS = 300

function askOf(cat: ExploreCategory): { kind: PublicKind; tag?: string } {
  if (cat === 'patterns') return { kind: 'pattern' }
  if (cat === 'all') return { kind: 'song' }
  return { kind: 'song', tag: EXPLORE_TAGS[cat] }
}

export function useExploreBrowse(ask: BrowseAsk | null): { browse: Browse; retry: () => void } {
  const library = usePublicLibrary()
  const online = useOnline()
  const [browse, setBrowse] = useState<Browse>({ kind: 'loading' })
  const [attempt, setAttempt] = useState(0)
  const cat = ask?.cat ?? 'all'
  const sort = ask?.sort ?? 'new'
  const q = ask?.q ?? ''
  const idle = ask === null
  useEffect(() => {
    if (idle) return
    let current = true
    const timer = setTimeout(() => {
      void browseForgiving(library, { ...askOf(cat), sort, query: q }).then((result) => {
        if (!current) return
        setBrowse(
          result.ok
            ? { kind: 'found', entries: result.value }
            : { kind: 'failed', reason: result.reason },
        )
      })
    }, SETTLE_MS)
    return () => {
      current = false
      clearTimeout(timer)
    }
  }, [library, cat, sort, q, online, attempt, idle])
  return { browse, retry: () => setAttempt((n) => n + 1) }
}
