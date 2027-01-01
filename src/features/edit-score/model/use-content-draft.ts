import { useCallback, useEffect, useEffectEvent, useRef, useState } from 'react'
import type { ContentKind } from '@/shared/api/content'
import { DRAFT_CHANGED, type KeptVersion } from '@/shared/api/content-editing'
import type { NetFailed, NetResult } from '@/shared/api/network'
import { REST_MS, sameValue, useBackOnline, usePageLeaving } from '@/shared/lib'
import type { Parsed } from '@/shared/lib/schema'
import { useContentEditing } from '@/shared/lib/content-editing'
import { draftTurn, keepUnsent, takeUnsent } from './unsent-drafts'

export type DraftLoad<T> =
  | { readonly state: 'loading' }
  | { readonly state: 'failed'; readonly reason: NetFailed['reason'] }
  | { readonly state: 'ready'; readonly value: T }

export const openingOf = (
  load: Exclude<DraftLoad<unknown>, { state: 'ready' }>,
): 'loading' | 'offline' | 'failed' =>
  load.state === 'loading' ? 'loading' : load.reason === 'offline' ? 'offline' : 'failed'

type DraftSaved = 'idle' | 'saving' | 'saved' | 'offline' | 'failed' | 'changed'

const savedAfter = ({ reason, code }: NetFailed): DraftSaved => {
  if (code === DRAFT_CHANGED) return 'changed'
  return reason === 'offline' ? 'offline' : 'failed'
}

export interface Unreadable {
  readonly ok: false
  readonly reason: 'unreadable'
}

export const readParsed = <T>(parsed: Parsed<T>): T | undefined =>
  parsed.ok ? parsed.value : undefined

export interface DraftSpec<T> {
  readonly kind: ContentKind
  readonly id: string
  read(body: unknown): T | undefined
  publishable?(value: T): boolean
  write(value: T): { readonly body: unknown; readonly meta: Readonly<Record<string, unknown>> }
  readonly fallback: T
}

export function useContentDraft<T>(spec: DraftSpec<T>) {
  const { kind, id, read, write, fallback, publishable } = spec
  const editing = useContentEditing()
  const [load, setLoad] = useState<DraftLoad<T>>({ state: 'loading' })
  const [written, setWritten] = useState<{ readonly value: T } | null>(null)
  const [saved, setSaved] = useState<DraftSaved>('idle')
  const [drafted, setDrafted] = useState(false)
  const [missing, setMissing] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const pending = useRef<{ value: T; timer?: number } | null>(null)
  const last = useRef<{ value: T } | null>(null)
  const busy = useRef(0)
  const session = useRef(0)
  const seen = useRef<readonly string[]>([])
  const publishedBody = useRef<{ body: unknown } | null>(null)

  const inTurn = useCallback(
    async <R>(run: () => Promise<R>): Promise<R> => {
      busy.current += 1
      try {
        return await draftTurn(editing, kind, id)(run)
      } finally {
        busy.current -= 1
      }
    },
    [editing, kind, id],
  )

  useEffect(() => {
    let current = true
    const open = async () => {
      if (!current) return
      const unsent = takeUnsent(editing, kind, id)
      const fromUnsent = unsent ? read(unsent.draft.body) : undefined
      if (unsent && fromUnsent !== undefined) {
        seen.current = [...unsent.after, unsent.draft.updatedAt]
        pending.current = { value: fromUnsent }
        last.current = { value: fromUnsent }
        setDrafted(true)
        setSaved('offline')
        return setLoad({ state: 'ready', value: fromUnsent })
      }
      const draft = await editing.draft(kind, id)
      if (!current) return
      if (!draft.ok) return setLoad({ state: 'failed', reason: draft.reason })
      seen.current = draft.value ? [draft.value.updatedAt] : []
      const fromDraft = draft.value ? read(draft.value.body) : undefined
      if (fromDraft !== undefined) {
        setDrafted(true)
        return setLoad({ state: 'ready', value: fromDraft })
      }
      const published = await editing.published(kind, id)
      if (!current) return
      if (!published.ok && published.reason !== 'refused')
        return setLoad({ state: 'failed', reason: published.reason })
      const fromServer = published.ok ? read(published.value) : undefined
      const blank = publishable !== undefined && !publishable(fallback)
      publishedBody.current = fromServer === undefined ? null : { body: write(fromServer).body }
      setMissing(published.ok && fromServer === undefined && blank)
      setLoad({ state: 'ready', value: fromServer ?? fallback })
    }
    void draftTurn(editing, kind, id)(open)
    return () => {
      current = false
    }
  }, [editing, kind, id, read, write, fallback, publishable, attempt])

  const storeWaiting = useCallback(
    async (toPublish: boolean): Promise<NetResult<void> | null> => {
      const waiting = pending.current
      if (!waiting) return null
      window.clearTimeout(waiting.timer)
      pending.current = null
      const storedIn = session.current
      setSaved('saving')
      const written = write(waiting.value)
      const unchanged =
        !toPublish &&
        publishedBody.current !== null &&
        sameValue(written.body, publishedBody.current.body)
      const after = seen.current
      const updatedAt = new Date().toISOString()
      seen.current = [...after, updatedAt]
      const result = await (unchanged
        ? editing.discardDraft(kind, id, after)
        : editing.saveDraft(kind, id, { ...written, updatedAt }, after))
      if (session.current !== storedIn) return result
      if (result.ok) {
        seen.current = [updatedAt]
        setDrafted(!unchanged)
        setSaved('saved')
      } else {
        pending.current ??= { value: waiting.value }
        setSaved(savedAfter(result))
      }
      return result
    },
    [editing, kind, id, write],
  )

  const flush = useCallback(
    async (): Promise<NetResult<void> | null> =>
      pending.current || busy.current > 0 ? inTurn(() => storeWaiting(false)) : null,
    [inTurn, storeWaiting],
  )

  const sendAgain = useCallback(() => void flush(), [flush])
  useBackOnline(saved === 'offline', sendAgain)

  const save = useCallback(
    (value: T) => {
      last.current = { value }
      setWritten({ value })
      if (pending.current) window.clearTimeout(pending.current.timer)
      pending.current = {
        value,
        timer: window.setTimeout(() => void flush(), REST_MS),
      }
    },
    [flush],
  )

  const leave = useEffectEvent(async () => {
    if (!pending.current && busy.current === 0) return
    await inTurn(async () => {
      await storeWaiting(false)
      const unsent = pending.current
      if (!unsent) return
      const draft = { ...write(unsent.value), updatedAt: new Date().toISOString() }
      keepUnsent({ editing, kind, id, draft, after: seen.current })
    })
  })
  useEffect(() => () => void leave(), [])
  usePageLeaving((event) => {
    void flush()
    if (busy.current > 0) event.preventDefault()
  })

  const publish = useCallback(
    (): Promise<NetResult<string> | Unreadable> =>
      inTurn(async () => {
        const stored = await storeWaiting(true)
        if (stored && !stored.ok) return stored
        const value = last.current?.value ?? (load.state === 'ready' ? load.value : undefined)
        if (value !== undefined) {
          const written = read(write(value).body)
          if (written === undefined || (publishable && !publishable(written)))
            return { ok: false, reason: 'unreadable' }
        }
        const result = await editing.publish(kind, id, { after: seen.current })
        if (result.ok) {
          publishedBody.current = value === undefined ? null : { body: write(value).body }
          setDrafted(pending.current !== null)
        } else if (result.code === DRAFT_CHANGED && value !== undefined) {
          pending.current ??= { value }
          setSaved('changed')
        }
        return result
      }),
    [inTurn, storeWaiting, editing, load, kind, id, read, write, publishable],
  )

  const discard = useCallback(
    (): Promise<NetResult<void>> =>
      inTurn(async () => {
        const waiting = pending.current
        window.clearTimeout(waiting?.timer)
        pending.current = null
        const result = await editing.discardDraft(kind, id)
        if (result.ok) setDrafted(false)
        else if (waiting) {
          pending.current ??= { value: waiting.value }
          setSaved(savedAfter(result))
        }
        return result
      }),
    [inTurn, editing, kind, id],
  )

  const keepMine = useCallback(
    () =>
      inTurn(async () => {
        const theirs = await editing.draft(kind, id)
        if (!theirs.ok) return setSaved(savedAfter(theirs))
        if (theirs.value) seen.current = [...seen.current, theirs.value.updatedAt]
        await storeWaiting(false)
      }),
    [inTurn, editing, kind, id, storeWaiting],
  )

  const versions = useCallback(
    (): Promise<NetResult<readonly KeptVersion[]>> => editing.versions(kind, id),
    [editing, kind, id],
  )
  const restore = useCallback(
    (version: string): Promise<NetResult<void>> => inTurn(() => editing.restore(kind, id, version)),
    [inTurn, editing, kind, id],
  )

  return {
    load,
    value: written ? written.value : load.state === 'ready' ? load.value : undefined,
    missing,
    saved,
    drafted,
    save,
    flush,
    publish,
    discard,
    keepMine,
    versions,
    restore,
    opened: attempt,
    reopen: () => {
      session.current += 1
      setLoad({ state: 'loading' })
      setSaved('idle')
      setDrafted(false)
      setMissing(false)
      if (pending.current) window.clearTimeout(pending.current.timer)
      pending.current = null
      last.current = null
      setWritten(null)
      publishedBody.current = null
      setAttempt((count) => count + 1)
    },
  }
}

export type ContentDraft<T = unknown> = ReturnType<typeof useContentDraft<T>>
