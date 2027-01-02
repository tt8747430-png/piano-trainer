import { useEffect, useRef, useState } from 'react'
import type { NetFailure } from '@/shared/api/network'
import type { PublicEntry, PublicKind, PublicSort } from '@/shared/api/public-library'
import { useBackOnline } from '@/shared/lib'
import { usePublicLibrary } from '@/shared/lib/public-library'
import { browseForgiving } from './browse-forgiving'
import { EXPLORE_TAGS, type ExploreCategory } from './explore-view'

type Browse =
  | { readonly kind: 'loading' }
  | { readonly kind: 'found'; readonly entries: readonly PublicEntry[] }
  | { readonly kind: 'failed'; readonly reason: NetFailure }

interface BrowseAsk {
  readonly cat: ExploreCategory
  readonly by?: string
  readonly sort: PublicSort
  readonly q: string
}

const SETTLE_MS = 300
const LOADING: Browse = { kind: 'loading' }

function askOf(cat: ExploreCategory): { kind: PublicKind; tag?: string } {
  if (cat === 'patterns') return { kind: 'pattern' }
  if (cat === 'all') return { kind: 'song' }
  return { kind: 'song', tag: EXPLORE_TAGS[cat] }
}

export function useExploreBrowse({ cat, by = '', sort, q }: BrowseAsk): {
  browse: Browse
  retry: () => void
} {
  const library = usePublicLibrary()
  const [attempt, setAttempt] = useState(0)
  const [answer, setAnswer] = useState<{ readonly list: string; readonly browse: Browse } | null>(
    null,
  )
  const typed = useRef(q)
  const list = `${cat} ${by} ${sort} ${attempt}`
  useEffect(() => {
    let current = true
    const settle = typed.current === q ? 0 : SETTLE_MS
    typed.current = q
    const timer = setTimeout(() => {
      void browseForgiving(library, { ...askOf(cat), author: by, sort, query: q }).then(
        (result) => {
          if (!current) return
          setAnswer({
            list,
            browse: result.ok
              ? { kind: 'found', entries: result.value }
              : { kind: 'failed', reason: result.reason },
          })
        },
      )
    }, settle)
    return () => {
      current = false
      clearTimeout(timer)
    }
  }, [library, cat, by, sort, q, list])
  const browse = answer?.list === list ? answer.browse : LOADING
  const retry = () => setAttempt((n) => n + 1)
  useBackOnline(browse.kind === 'failed' && browse.reason === 'offline', retry)
  return { browse, retry }
}
