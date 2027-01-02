import { useCallback, useEffect, useMemo, useState } from 'react'
import { isRecord } from '@/shared/lib'
import { SOURCE_CHANGED, type TextKind } from '@/shared/api/content-sources'
import type { NetFailure } from '@/shared/api/network'
import {
  alignCatalogs,
  fuzzyCounts,
  mergedCatalog,
  problemOfRefusal,
  readPo,
  rememberedOf,
  writePo,
  type CatalogEntry,
  type Catalogs,
  type Language,
  type Remembered,
  type SourceProblem,
} from '@/shared/lib/content-source'
import { useContentEditing } from '@/shared/lib/content-editing'
import { useContentSources } from '@/shared/lib/content-sources'
import { openText, type KeptText } from './open-text'
import { compileText } from './text-kinds'
import { workAfterSave, type Work } from './text-work'

type TextLoad =
  | { readonly state: 'loading' }
  | { readonly state: 'failed'; readonly reason: NetFailure; readonly code?: string }
  | { readonly state: 'ready' }

export type Outcome<T> =
  | { readonly kind: 'done'; readonly value: T }
  | { readonly kind: 'refused'; readonly problem: SourceProblem }
  | { readonly kind: 'failed'; readonly reason: NetFailure | 'unreadable'; readonly code?: string }

type Imported =
  | { readonly kind: 'done'; readonly taken: readonly string[] }
  | { readonly kind: 'broken'; readonly at: string }
  | { readonly kind: 'foreign' }

const NO_CATALOGS: Catalogs = { ru: {} }

function entryWith(entry: CatalogEntry, tgt: string): CatalogEntry {
  const { prev_src: _, ...rest } = entry
  return { ...rest, tgt, state: tgt.trim() === '' ? 'untranslated' : 'translated' }
}

const failureOf = ({ reason, code }: { reason: NetFailure; code?: string }) => ({
  reason,
  ...(code ? { code } : {}),
})

const titleOf = (body: unknown): unknown => (isRecord(body) ? body.title : undefined)

export function useTextEditor(kind: TextKind, id: string) {
  const sources = useContentSources()
  const editing = useContentEditing()
  const [load, setLoad] = useState<TextLoad>({ state: 'loading' })
  const [kept, setKept] = useState<KeptText>({
    source: '',
    rev: null,
    catalogs: NO_CATALOGS,
    stored: false,
    published: false,
    follows: [],
  })
  const [work, setWork] = useState<Work>({ source: '', catalogs: NO_CATALOGS, alignedTo: '' })
  const [memory, setMemory] = useState<readonly Remembered[]>([])
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let current = true
    const opened = (text: KeptText) => {
      if (!current) return
      setKept(text)
      setWork({ source: text.source, catalogs: text.catalogs, alignedTo: text.source })
      setLoad({ state: 'ready' })
    }
    void (async () => {
      const text = await openText(editing, sources, kind, id)
      if (!current) return
      if (!text.ok) return setLoad({ state: 'failed', ...failureOf(text) })
      const remembered = await sources.memory('ru')
      if (current && remembered.ok) setMemory(remembered.value)
      opened(text.value)
    })()
    return () => {
      current = false
    }
  }, [sources, editing, kind, id, attempt])

  const aligned = useMemo(
    () =>
      work.source === work.alignedTo
        ? ({ ok: true, value: work.catalogs } as const)
        : alignCatalogs(work.alignedTo, work.source, work.catalogs),
    [work],
  )

  const dirty = work.source !== kept.source || work.catalogs !== kept.catalogs

  const write = useCallback((source: string) => setWork((was) => ({ ...was, source })), [])

  const translate = useCallback(
    (language: Language, hash: string, tgt: string) => {
      if (!aligned.ok) return
      const entry = aligned.value[language][hash]
      if (!entry) return
      setWork((was) => ({
        source: was.source,
        alignedTo: was.source,
        catalogs: {
          ...aligned.value,
          [language]: { ...aligned.value[language], [hash]: entryWith(entry, tgt) },
        },
      }))
    },
    [aligned],
  )

  const keep = useCallback(
    (language: Language, hash: string) => {
      if (!aligned.ok) return
      const entry = aligned.value[language][hash]
      if (entry) translate(language, hash, entry.tgt)
    },
    [aligned, translate],
  )

  const save = useCallback(async (): Promise<Outcome<Readonly<Record<Language, number>>>> => {
    if (!aligned.ok) {
      const problem = problemOfRefusal(aligned)
      return problem ? { kind: 'refused', problem } : { kind: 'failed', reason: 'unreadable' }
    }
    const catalogs = aligned.value
    const saved = await sources.save(kind, id, { source: work.source, rev: kept.rev, catalogs })
    if (!saved.ok) return { kind: 'failed', ...failureOf(saved) }
    const remembered = rememberedOf(catalogs.ru)
    await sources.remember('ru', remembered)
    setMemory((was) => [
      ...was.filter(({ srcHash }) => !remembered.some((each) => each.srcHash === srcHash)),
      ...remembered,
    ])
    setKept((was) => ({
      ...was,
      source: work.source,
      rev: saved.value,
      catalogs,
      stored: true,
      published: false,
    }))
    setWork((now) => workAfterSave(now, work, catalogs))
    return { kind: 'done', value: fuzzyCounts(kept.catalogs, catalogs) }
  }, [aligned, sources, kind, id, work, kept])

  const publish = useCallback(
    async ({ overDraft = false } = {}): Promise<Outcome<string>> => {
      const catalogs = aligned.ok ? aligned.value : kept.catalogs
      const compiled = compileText(kind, work.source, catalogs)
      if (!compiled.ok) {
        const problem = problemOfRefusal(compiled)
        return problem ? { kind: 'refused', problem } : { kind: 'failed', reason: 'unreadable' }
      }
      const now = await sources.open(kind, id)
      if (!now.ok) return { kind: 'failed', ...failureOf(now) }
      if ((now.value?.rev ?? null) !== kept.rev)
        return { kind: 'failed', reason: 'refused', code: SOURCE_CHANGED }
      const replaced = overDraft ? await editing.draft(kind, id) : null
      if (replaced && !replaced.ok) return { kind: 'failed', ...failureOf(replaced) }
      const title = titleOf(compiled.value)
      const updatedAt = new Date().toISOString()
      const follows = [...kept.follows, ...(replaced?.value ? [replaced.value.updatedAt] : [])]
      setKept((was) => ({ ...was, follows: [...follows, updatedAt] }))
      const drafted = await editing.saveDraft(
        kind,
        id,
        { body: compiled.value, meta: title === undefined ? {} : { title }, updatedAt },
        follows,
      )
      if (!drafted.ok) return { kind: 'failed', ...failureOf(drafted) }
      if (dirty || !kept.stored) {
        const saved = await save()
        if (saved.kind !== 'done') return saved
      }
      const published = await editing.publish(kind, id, { after: [updatedAt] })
      if (!published.ok) return { kind: 'failed', ...failureOf(published) }
      setKept((was) => ({ ...was, published: true }))
      return { kind: 'done', value: published.value }
    },
    [aligned, kept, dirty, save, kind, work.source, editing, sources, id],
  )

  const exportPo = useCallback(
    (language: Language) => writePo(aligned.ok ? aligned.value[language] : {}, language),
    [aligned],
  )

  const importPo = useCallback(
    (language: Language, text: string): Imported => {
      if (!aligned.ok) return { kind: 'foreign' }
      const read = readPo(text)
      if (!read.ok) return { kind: 'broken', at: read.field }
      const merged = mergedCatalog(aligned.value[language], read.value)
      if (!merged.ok) return { kind: 'foreign' }
      const taken = Object.entries(merged.value).flatMap(([hash, entry]) =>
        aligned.value[language][hash] === entry ? [] : [hash],
      )
      setWork((was) => ({
        source: was.source,
        alignedTo: was.source,
        catalogs: { ...aligned.value, [language]: merged.value },
      }))
      return { kind: 'done', taken }
    },
    [aligned],
  )

  return {
    load,
    retry: () => {
      setLoad({ state: 'loading' })
      setAttempt((n) => n + 1)
    },
    source: work.source,
    catalogs: aligned,
    kept,
    dirty,
    memory,
    write,
    translate,
    keep,
    save,
    publish,
    exportPo,
    importPo,
  }
}

export type TextEditor = ReturnType<typeof useTextEditor>
