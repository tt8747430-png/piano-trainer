import { useCallback, useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { NetFailed, NetResult } from '@/shared/api/network'
import type { LearnerProfile } from '@/shared/api/profile'
import {
  DESCRIPTION_MAX,
  TAG_MAX,
  TAGS_MAX,
  type PublicEntry,
  type PublicKind,
  type PublicLicence,
  PUBLISH_LIMIT_CODE,
  type PublicType,
  type Published,
} from '@/shared/api/public-library'
import { contentHash, useOnline } from '@/shared/lib'
import { useAccount, useLearnerProfile } from '@/shared/lib/account'
import { usePublicLibrary } from '@/shared/lib/public-library'

export type PublishSaid =
  'published' | 'updated' | 'unpublished' | 'offline' | 'limit' | 'failed' | null

type PublishState = 'loading' | 'offline' | 'failed' | 'unpublished' | 'published' | 'changed'

export const publishSaidOf = (failed: NetFailed): PublishSaid =>
  failed.reason === 'offline' ? 'offline' : failed.code === PUBLISH_LIMIT_CODE ? 'limit' : 'failed'

export const publicNameOf = (
  profile: Pick<LearnerProfile, 'name' | 'public'> | null,
  unnamed: string,
): string => (profile?.public && profile.name ? profile.name : unnamed)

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

type Details =
  | { readonly id: string; readonly read: false }
  | {
      readonly id: string
      readonly read: true
      readonly face: Partial<PublishFace>
      readonly saves: number
    }

type PublicFace = Pick<PublicEntry, 'title' | 'meta' | 'saves'>

export interface PublishItem extends Pick<PublicEntry, 'opening' | 'openingHand'> {
  readonly kind: PublicKind
  readonly sourceId: string
  readonly title: string
  readonly meta: PublicEntry['meta']
  readonly composer?: string
  readonly tags?: readonly string[]
  readonly body: unknown
}

const faceOf = ({ title, meta }: PublicFace): Partial<PublishFace> => ({
  title,
  description: meta.description ?? '',
  ...(meta.composer ? { composer: meta.composer } : {}),
  ...(meta.type ? { type: meta.type } : {}),
  ...(meta.tags ? { tags: meta.tags } : {}),
  ...(meta.licence ? { licence: meta.licence } : {}),
})

export const detailsRead = (
  id: string,
  answer: NetResult<{ readonly entry: PublicFace } | null>,
): Details =>
  answer.ok && answer.value
    ? { id, read: true, face: faceOf(answer.value.entry), saves: answer.value.entry.saves }
    : { id, read: false }

export function usePublish(item: PublishItem | null, onPublished: () => void) {
  const id = item?.sourceId ?? null
  const library = usePublicLibrary()
  const { t } = useTranslation('songs')
  const { account } = useAccount()
  const { state: profile } = useLearnerProfile()
  const online = useOnline()
  const [published, setPublished] = useState<Published | null | undefined>(undefined)
  const [unread, setUnread] = useState(false)
  const [said, setSaid] = useState<PublishSaid>(null)
  const [busy, setBusy] = useState(false)
  const [details, setDetails] = useState<Details | null>(null)
  const [attempt, setAttempt] = useState(0)
  const body = item?.body ?? null
  const version = useMemo(() => (body ? contentHash(JSON.stringify(body)) : ''), [body])
  const accountId = account?.id

  useEffect(() => {
    if (!accountId || !online || !id) return
    let current = true
    void library.mine().then((result) => {
      if (!current) return
      setUnread(!result.ok)
      if (result.ok) setPublished(result.value.find((each) => each.sourceId === id) ?? null)
    })
    return () => {
      current = false
    }
  }, [library, accountId, online, id, attempt])

  const publicId = published?.id ?? null
  useEffect(() => {
    if (!publicId || !online) return
    let current = true
    void library.item(publicId).then((result) => {
      if (current) setDetails(detailsRead(publicId, result))
    })
    return () => {
      current = false
    }
  }, [library, publicId, online, attempt])
  const known = details?.id === publicId ? details : null
  const shown = known?.read ? known : null
  const readAgain = () => {
    setUnread(false)
    setDetails(null)
    setAttempt((was) => was + 1)
  }

  const state = ((): PublishState => {
    if (!account || published === null) return 'unpublished'
    if (published) return published.version === version ? 'published' : 'changed'
    if (!online) return 'offline'
    return unread ? 'failed' : 'loading'
  })()

  const authorName = publicNameOf(
    profile.kind === 'ready' ? profile.profile : null,
    t('explore.learner'),
  )

  const authorPicture =
    profile.kind === 'ready' && profile.profile?.public ? profile.profile.avatar : null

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
      if (!result.ok) return setSaid(publishSaidOf(result))
      onPublished()
      setSaid(published ? 'updated' : 'published')
      setPublished(result.value)
      setDetails({
        id: result.value.id,
        read: true,
        face: { ...next, description: said, composer, tags },
        saves: shown?.saves ?? 0,
      })
    },
    [account, authorName, library, id, item, body, version, published, shown, onPublished],
  )

  const unpublish = useCallback(async () => {
    if (!id) return
    setBusy(true)
    const result = await library.unpublish(id)
    setBusy(false)
    if (!result.ok) return setSaid(publishSaidOf(result))
    setSaid('unpublished')
    setPublished(null)
  }, [library, id])

  return {
    state,
    said,
    busy,
    signedIn: account !== null,
    authorName,
    authorPicture,
    publicId,
    face,
    details: shown ? 'read' : !online ? 'offline' : known ? 'failed' : 'reading',
    readAgain,
    saves: shown?.saves ?? 0,
    publish,
    unpublish,
  }
}
