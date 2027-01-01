import { useEffect, useState } from 'react'
import type { ContentKind } from '@/shared/api/content'
import type { NetFailure, NetResult } from '@/shared/api/network'
import { useContentEditing } from '@/shared/lib/content-editing'

type PublishStanding = 'unpublished' | 'published' | 'changed'

interface StandingRead {
  readonly published: boolean | null
  readonly unread: Exclude<NetFailure, 'refused'> | null
}

const UNREAD: StandingRead = { published: null, unread: null }

export const standingRead = (answer: NetResult<unknown>): StandingRead =>
  answer.ok || answer.reason === 'refused'
    ? { published: answer.ok, unread: null }
    : { published: null, unread: answer.reason }

export function useStanding(
  kind: ContentKind,
  id: string,
  draft: { readonly drafted: boolean; readonly opened: number },
) {
  const editing = useContentEditing()
  const [{ published, unread }, setRead] = useState(UNREAD)
  useEffect(() => {
    let current = true
    void editing.published(kind, id).then((result) => {
      if (current) setRead(standingRead(result))
    })
    return () => {
      current = false
    }
  }, [editing, kind, id, draft.opened])
  const standing: PublishStanding = !published
    ? 'unpublished'
    : draft.drafted
      ? 'changed'
      : 'published'
  const setPublished = (next: boolean) => setRead({ published: next, unread: null })
  return { published, unread, setPublished, standing }
}
