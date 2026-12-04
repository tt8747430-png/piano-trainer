import { useCallback, useEffect, useMemo, useState } from 'react'
import type { NetFailed } from '@/shared/api/network'
import {
  DESCRIPTION_MAX,
  TAG_MAX,
  TAGS_MAX,
  type PublicEntry,
  type PublicKind,
  type PublicLicence,
  type PublicType,
  type Published,
} from '@/shared/api/public-library'
import { contentHash, useOnline } from '@/shared/lib'
import { useProgressStoreApi } from '@/entities/progress'
import { recordFirst } from '@/features/record-practised'
import { useAccount } from '@/shared/lib/account'
import { usePublicLibrary } from '@/shared/lib/public-library'

export type PublishSaid =
  'published' | 'updated' | 'unpublished' | 'offline' | 'limit' | 'failed' | null

export type PublishState = 'unknown' | 'unpublished' | 'published' | 'changed'

const saidOf = (failed: NetFailed): PublishSaid =>
  failed.reason === 'offline' ? 'offline' : failed.detail?.includes('limit') ? 'limit' : 'failed'

export const DESCRIPTION_MIN = 20

export const descriptionOf = (text: string) => text.trim().slice(0, DESCRIPTION_MAX)

export const describes = (text: string) => descriptionOf(text).length >= DESCRIPTION_MIN

export interface PublishFace {
  readonly title: string
  readonly composer: string
  readonly type: PublicType
  readonly tags: readonly string[]
  readonly description: string
  readonly licence: PublicLicence
}

export const tagOf = (text: string) => text.trim().slice(0, TAG_MAX)

export function findability(face: PublishFace, kind: PublicKind) {
  const parts = [
    face.title.trim() !== '',
    ...(kind === 'song' ? [face.composer.trim() !== '', true] : []),
    face.tags.length > 0,
    describes(face.description),
  ]
  return { filled: parts.filter(Boolean).length, of: parts.length }
}

interface Shown {
  readonly id: string
  readonly face: Partial<PublishFace>
  readonly saves: number
}

export interface PublishItem {
  readonly kind: PublicKind
  readonly sourceId: string
  readonly title: string
  readonly meta: PublicEntry['meta']
  readonly composer?: string
  readonly tags?: readonly string[]
  readonly body: unknown
}

const faceOf = ({ title, meta }: PublicEntry): Partial<PublishFace> => ({
  title,
  description: meta.description ?? '',
  ...(meta.composer ? { composer: meta.composer } : {}),
  ...(meta.type ? { type: meta.type } : {}),
  ...(meta.tags ? { tags: meta.tags } : {}),
  ...(meta.licence ? { licence: meta.licence } : {}),
})

export function usePublish(item: PublishItem | null) {
  const id = item?.sourceId ?? null
  const library = usePublicLibrary()
  const { account } = useAccount()
  const online = useOnline()
  const progress = useProgressStoreApi()
  const [published, setPublished] = useState<Published | null | undefined>(undefined)
  const [said, setSaid] = useState<PublishSaid>(null)
  const [busy, setBusy] = useState(false)
  const [details, setDetails] = useState<Shown | null>(null)
  const body = item?.body ?? null
  const version = useMemo(() => (body ? contentHash(JSON.stringify(body)) : ''), [body])
  const accountId = account?.id

  useEffect(() => {
    if (!accountId || !online || !id) return
    let current = true
    void library.mine().then((result) => {
      if (current && result.ok)
        setPublished(result.value.find((each) => each.sourceId === id) ?? null)
    })
    return () => {
      current = false
    }
  }, [library, accountId, online, id])

  const publicId = published?.id ?? null
  useEffect(() => {
    if (!publicId || !online) return
    let current = true
    void library.item(publicId).then((result) => {
      if (current && result.ok && result.value)
        setDetails({
          id: publicId,
          face: faceOf(result.value.entry),
          saves: result.value.entry.saves,
        })
    })
    return () => {
      current = false
    }
  }, [library, publicId, online])
  const shown = details && details.id === publicId ? details : null

  const state: PublishState =
    !account || published === undefined
      ? account
        ? 'unknown'
        : 'unpublished'
      : published === null
        ? 'unpublished'
        : published.version === version
          ? 'published'
          : 'changed'

  const authorName = account ? account.name || account.email.split('@')[0] || account.email : ''

  const face: PublishFace = {
    title: shown?.face.title ?? item?.title ?? '',
    composer: shown?.face.composer ?? item?.composer ?? '',
    type: shown?.face.type ?? 'original',
    tags: shown?.face.tags ?? item?.tags?.slice(0, TAGS_MAX) ?? [],
    description: shown?.face.description ?? '',
    licence: shown?.face.licence ?? 'all-rights-reserved',
  }

  const publish = useCallback(
    async (next: PublishFace) => {
      if (!account || !id || !item || !body) return
      const said = descriptionOf(next.description)
      const composer = next.composer.trim()
      const tags = [...new Set(next.tags.map(tagOf).filter(Boolean))].slice(0, TAGS_MAX)
      setBusy(true)
      const result = await library.publish({
        kind: item.kind,
        sourceId: id,
        title: next.title.trim() || item.title,
        authorName,
        meta: {
          ...item.meta,
          ...(said ? { description: said } : {}),
          ...(item.kind === 'song' && composer ? { composer } : {}),
          ...(item.kind === 'song' ? { type: next.type } : {}),
          ...(tags.length > 0 ? { tags } : {}),
          licence: next.licence,
        },
        body,
        version,
      })
      setBusy(false)
      if (!result.ok) return setSaid(saidOf(result))
      recordFirst(progress, 'published', new Date())
      setSaid(published ? 'updated' : 'published')
      setPublished(result.value)
      setDetails({
        id: result.value.id,
        face: { ...next, description: said, composer, tags },
        saves: shown?.saves ?? 0,
      })
    },
    [account, authorName, library, id, item, body, version, published, shown, progress],
  )

  const unpublish = useCallback(async () => {
    if (!id) return
    setBusy(true)
    const result = await library.unpublish(id)
    setBusy(false)
    if (!result.ok) return setSaid(saidOf(result))
    setSaid('unpublished')
    setPublished(null)
  }, [library, id])

  return {
    state,
    said,
    busy,
    signedIn: account !== null,
    authorName,
    publicId,
    face,
    saves: shown?.saves ?? 0,
    publish,
    unpublish,
  }
}
