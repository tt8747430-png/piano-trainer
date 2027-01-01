import { useCallback, useEffect, useEffectEvent, useRef, useState } from 'react'
import type { ContentKind } from '@/shared/api/content'
import type { KeptVersion } from '@/shared/api/content-editing'
import type { NetFailed, NetResult } from '@/shared/api/network'
import { REST_MS, sameValue, useBackOnline, usePageLeaving } from '@/shared/lib'
import type { Parsed } from '@/shared/lib/schema'
import { useContentEditing } from '@/shared/lib/content-editing'
import { keepUnsent, takeUnsent } from './unsent-drafts'

export type DraftLoad<T> =
  | { readonly state: 'loading' }
  | { readonly state: 'failed'; readonly reason: NetFailed['reason'] }
  | { readonly state: 'ready'; readonly value: T }

export const openingOf = (
  load: Exclude<DraftLoad<unknown>, { state: 'ready' }>,
): 'loading' | 'offline' | 'failed' =>
  load.state === 'loading' ? 'loading' : load.reason === 'offline' ? 'offline' : 'failed'

type DraftSaved = 'idle' | 'saving' | 'saved' | 'offline' | 'failed'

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
  const sending = useRef(0)
  const allSent = useRef<Promise<unknown>>(Promise.resolve())
  const publishedBody = useRef<{ body: unknown } | null>(null)

  useEffect(() => {
    let current = true
    void (async () => {
      await Promise.resolve()
      if (!current) return
      const unsent = takeUnsent(editing, kind, id)
      const fromUnsent = unsent ? read(unsent.body) : undefined
      if (fromUnsent !== undefined) {
        pending.current = { value: fromUnsent }
        last.current = { value: fromUnsent }
        setDrafted(true)
        setSaved('offline')
        return setLoad({ state: 'ready', value: fromUnsent })
      }
      const draft = await editing.draft(kind, id)
      if (!current) return
      if (!draft.ok) return setLoad({ state: 'failed', reason: draft.reason })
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
    })()
    return () => {
      current = false
    }
  }, [editing, kind, id, read, write, fallback, publishable, attempt])

  const storeNow = useCallback(
    async (value: T, toPublish: boolean) => {
      setSaved('saving')
      sending.current += 1
      const written = write(value)
      const unchanged =
        !toPublish &&
        publishedBody.current !== null &&
        sameValue(written.body, publishedBody.current.body)
      const result = await (unchanged
        ? editing.discardDraft(kind, id)
        : editing.saveDraft(kind, id, written))
      sending.current -= 1
      if (result.ok) {
        setDrafted(!unchanged)
        setSaved('saved')
      } else {
        pending.current ??= { value }
        setSaved(result.reason === 'offline' ? 'offline' : 'failed')
      }
      return result
    },
    [editing, kind, id, write],
  )

  const store = useCallback(
    (value: T, toPublish: boolean) => {
      const stored = storeNow(value, toPublish)
      allSent.current = Promise.all([allSent.current, stored])
      return stored
    },
    [storeNow],
  )

  const send = useCallback(
    async (toPublish: boolean): Promise<NetResult<void> | null> => {
      const waiting = pending.current
      if (!waiting) return null
      window.clearTimeout(waiting.timer)
      pending.current = null
      return store(waiting.value, toPublish)
    },
    [store],
  )
  const flush = useCallback(() => send(false), [send])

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
    const waiting = pending.current
    const result = await flush()
    if (waiting && result && !result.ok)
      keepUnsent({ editing, kind, id, draft: write(waiting.value) })
  })
  useEffect(() => () => void leave(), [])
  usePageLeaving((event) => {
    void flush()
    if (sending.current > 0) event.preventDefault()
  })

  const publish = useCallback(async (): Promise<NetResult<string> | Unreadable> => {
    await allSent.current
    const flushed = await send(true)
    if (flushed && !flushed.ok) return flushed
    const value = last.current?.value ?? (load.state === 'ready' ? load.value : undefined)
    if (value !== undefined) {
      const written = read(write(value).body)
      if (written === undefined || (publishable && !publishable(written)))
        return { ok: false, reason: 'unreadable' }
    }
    const result = await editing.publish(kind, id)
    if (result.ok) {
      publishedBody.current = value === undefined ? null : { body: write(value).body }
      setDrafted(false)
    }
    return result
  }, [editing, send, load, kind, id, read, write, publishable])

  const discard = useCallback(async (): Promise<NetResult<void>> => {
    if (pending.current) window.clearTimeout(pending.current.timer)
    await allSent.current
    pending.current = null
    const result = await editing.discardDraft(kind, id)
    if (result.ok) setDrafted(false)
    return result
  }, [editing, kind, id])

  const versions = useCallback(
    (): Promise<NetResult<readonly KeptVersion[]>> => editing.versions(kind, id),
    [editing, kind, id],
  )
  const restore = useCallback(
    async (version: string): Promise<NetResult<void>> => {
      await allSent.current
      return editing.restore(kind, id, version)
    },
    [editing, kind, id],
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
    versions,
    restore,
    opened: attempt,
    reopen: () => {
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
