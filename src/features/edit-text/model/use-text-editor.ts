import { useCallback, useEffect, useMemo, useState } from 'react'
import { isRecord } from '@/shared/lib'
import type { TextKind } from '@/shared/api/content-sources'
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
import { compileText, decompileText } from './text-kinds'
import { workAfterSave, type Work } from './text-work'

type TextLoad =
  | { readonly state: 'loading' }
  | { readonly state: 'failed'; readonly reason: NetFailure; readonly code?: string }
  | { readonly state: 'ready' }

interface Kept {
  readonly source: string
  readonly rev: number | null
  readonly catalogs: Catalogs
}

export type Outcome<T> =
  | { readonly kind: 'done'; readonly value: T }
  | { readonly kind: 'refused'; readonly problem: SourceProblem }
  | { readonly kind: 'failed'; readonly reason: NetFailure | 'unreadable'; readonly code?: string }

const NO_CATALOGS: Catalogs = { ru: {} }

function entryWith(entry: CatalogEntry, tgt: string): CatalogEntry {
  const { prev_src: _, ...rest } = entry
  return { ...rest, tgt, state: tgt.trim() === '' ? 'untranslated' : 'translated' }
}

const titleOf = (body: unknown): unknown => (isRecord(body) ? body.title : undefined)

export function useTextEditor(kind: TextKind, id: string) {
  const sources = useContentSources()
  const editing = useContentEditing()
  const [load, setLoad] = useState<TextLoad>({ state: 'loading' })
  const [kept, setKept] = useState<Kept>({ source: '', rev: null, catalogs: NO_CATALOGS })
  const [work, setWork] = useState<Work>({ source: '', catalogs: NO_CATALOGS, alignedTo: '' })
  const [memory, setMemory] = useState<readonly Remembered[]>([])
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let current = true
    const opened = (text: Kept) => {
      if (!current) return
      setKept(text)
      setWork({ source: text.source, catalogs: text.catalogs, alignedTo: text.source })
      setLoad({ state: 'ready' })
    }
    void (async () => {
      const found = await sources.open(kind, id)
      if (!current) return
      if (!found.ok) {
        setLoad({
          state: 'failed',
          reason: found.reason,
          ...(found.code ? { code: found.code } : {}),
        })
        return
      }
      const remembered = await sources.memory('ru')
      if (current && remembered.ok) setMemory(remembered.value)
      if (found.value) return opened(found.value)
      const draft = await editing.draft(kind, id)
      const body =
        draft.ok && draft.value
          ? ({ ok: true, value: draft.value.body } as const)
          : draft.ok
            ? await editing.published(kind, id)
            : draft
      if (!current) return
      if (!body.ok) {
        setLoad({ state: 'failed', reason: body.reason })
        return
      }
      const written = decompileText(kind, id, body.value)
      if (!written.ok) {
        setLoad({ state: 'failed', reason: 'failed', code: 'unreadable' })
        return
      }
      opened({
        source: written.value.source,
        rev: null,
        catalogs: { ru: written.value.catalog },
      })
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
    if (!saved.ok)
      return { kind: 'failed', reason: saved.reason, ...(saved.code ? { code: saved.code } : {}) }
    const remembered = rememberedOf(catalogs.ru)
    await sources.remember('ru', remembered)
    setMemory((was) => [
      ...was.filter(({ srcHash }) => !remembered.some((each) => each.srcHash === srcHash)),
      ...remembered,
    ])
    setKept({ source: work.source, rev: saved.value, catalogs })
    setWork((now) => workAfterSave(now, work, catalogs))
    return { kind: 'done', value: fuzzyCounts(kept.catalogs, catalogs) }
  }, [aligned, sources, kind, id, work, kept])

  const publish = useCallback(async (): Promise<Outcome<string>> => {
    const catalogs = aligned.ok ? aligned.value : kept.catalogs
    if (dirty) {
      const saved = await save()
      if (saved.kind !== 'done') return saved
    }
    const compiled = compileText(kind, work.source, catalogs)
    if (!compiled.ok) {
      const problem = problemOfRefusal(compiled)
      return problem ? { kind: 'refused', problem } : { kind: 'failed', reason: 'unreadable' }
    }
    const title = titleOf(compiled.value)
    const drafted = await editing.saveDraft(kind, id, {
      body: compiled.value,
      meta: title === undefined ? {} : { title },
    })
    if (!drafted.ok) return { kind: 'failed', reason: drafted.reason }
    const published = await editing.publish(kind, id)
    return published.ok
      ? { kind: 'done', value: published.value }
      : { kind: 'failed', reason: published.reason }
  }, [aligned, kept.catalogs, dirty, save, kind, work.source, editing, id])

  const exportPo = useCallback(
    (language: Language) => writePo(aligned.ok ? aligned.value[language] : {}, language),
    [aligned],
  )

  const importPo = useCallback(
    (language: Language, text: string): Outcome<number> => {
      if (!aligned.ok) return { kind: 'failed', reason: 'unreadable' }
      const read = readPo(text)
      const merged = read.ok ? mergedCatalog(aligned.value[language], read.value) : read
      if (!merged.ok) return { kind: 'failed', reason: 'unreadable' }
      const taken = Object.entries(merged.value).filter(
        ([hash, entry]) => aligned.value[language][hash] !== entry,
      ).length
      setWork((was) => ({
        source: was.source,
        alignedTo: was.source,
        catalogs: { ...aligned.value, [language]: merged.value },
      }))
      return { kind: 'done', value: taken }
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
