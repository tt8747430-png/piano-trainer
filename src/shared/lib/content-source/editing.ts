import Markdoc from '@markdoc/markdoc'
import { refused, type Parsed } from '@/shared/lib/schema'
import {
  alignSegments,
  FUZZY_AT_LEAST,
  similarity,
  type Catalog,
  type CatalogEntry,
  type Catalogs,
  type EntryState,
  type Language,
} from './catalog'
import { extractSegments } from './read-source'
import { marksOf, memoryHash, placeholderProblem } from './segment'
import { MARKDOC_CONFIG } from './tags'

export const turnedFuzzy = (before: Catalog, after: Catalog): number =>
  Object.entries(after).filter(
    ([hash, { state }]) => state === 'fuzzy' && before[hash]?.state !== 'fuzzy',
  ).length

export function alignCatalogs(
  previous: string,
  next: string,
  catalogs: Catalogs,
): Parsed<Catalogs> {
  const after = extractSegments(next)
  if (!after.ok) return after
  const before = extractSegments(previous)
  return {
    ok: true,
    value: { ru: alignSegments(before.ok ? before.value : [], after.value, catalogs.ru) },
  }
}

export const fuzzyCounts = (
  before: Catalogs,
  after: Catalogs,
): Readonly<Record<Language, number>> => ({ ru: turnedFuzzy(before.ru, after.ru) })

export type Counts = Readonly<Record<Exclude<EntryState, 'obsolete'>, number>>

export function catalogCounts(catalog: Catalog): Counts {
  const counts = { translated: 0, fuzzy: 0, untranslated: 0 }
  for (const { state } of Object.values(catalog)) if (state !== 'obsolete') counts[state] += 1
  return counts
}

export interface Placeholder {
  readonly n: number
  readonly pair: boolean
  readonly shown: string
}

export function placeholdersOf(src: string, shown: ReadonlyMap<number, string>): Placeholder[] {
  return marksOf(src).flatMap(({ n, shape }): Placeholder[] => {
    if (shape === 'close') return []
    if (shape === 'self') return [{ n, pair: false, shown: shown.get(n) ?? '' }]
    const inner = new RegExp(`<${n}>(.*?)</${n}>`).exec(src)?.[1] ?? ''
    return [{ n, pair: true, shown: inner.replace(/<\/?\d+\/?>/g, '') }]
  })
}

export const fitsPlaceholders = (src: string, tgt: string): boolean =>
  tgt.trim() === '' || placeholderProblem(src, tgt) === null

export interface Inserted {
  readonly text: string
  readonly from: number
  readonly to: number
}

export function insertPlaceholder(
  text: string,
  from: number,
  to: number,
  { n, pair }: Pick<Placeholder, 'n' | 'pair'>,
): Inserted {
  const before = text.slice(0, from)
  const chosen = text.slice(from, to)
  const after = text.slice(to)
  if (!pair) {
    const mark = `<${n}/>`
    const at = from + mark.length
    return { text: before + mark + after, from: at, to: at }
  }
  const open = `<${n}>`
  return {
    text: `${before}${open}${chosen}</${n}>${after}`,
    from: from + open.length,
    to: to + open.length,
  }
}

export interface Remembered {
  readonly srcHash: string
  readonly src: string
  readonly tgt: string
}

export interface Suggestion {
  readonly src: string
  readonly tgt: string
  readonly score: number
}

export function memoryFor(
  src: string,
  memory: readonly Remembered[],
  limit = 3,
): readonly Suggestion[] {
  const near = memory
    .flatMap(({ src: was, tgt }): Suggestion[] => {
      if (tgt.trim() === '') return []
      const score = similarity(src, was)
      return score >= FUZZY_AT_LEAST ? [{ src: was, tgt, score }] : []
    })
    .sort((a, b) => b.score - a.score)
  const kept = new Map<string, Suggestion>()
  for (const suggestion of near) if (!kept.has(suggestion.tgt)) kept.set(suggestion.tgt, suggestion)
  return [...kept.values()].slice(0, limit)
}

export function rememberedOf(catalog: Catalog): readonly Remembered[] {
  const translated = Object.values(catalog).flatMap(({ src, tgt, state }) =>
    state === 'translated' && tgt.trim() !== '' ? [{ srcHash: memoryHash(src), src, tgt }] : [],
  )
  return [...new Map(translated.map((each) => [each.srcHash, each])).values()]
}

export interface DiffPart {
  readonly text: string
  readonly change: 'same' | 'gone' | 'new'
}

export function wordDiff(before: string, after: string): readonly DiffPart[] {
  const a = before.split(/(\s+)/).filter(Boolean)
  const b = after.split(/(\s+)/).filter(Boolean)
  const longest = Array.from({ length: a.length + 1 }, () =>
    new Array<number>(b.length + 1).fill(0),
  )
  for (let i = a.length - 1; i >= 0; i--)
    for (let j = b.length - 1; j >= 0; j--) {
      const row = longest[i]
      if (row)
        row[j] =
          a[i] === b[j]
            ? (longest[i + 1]?.[j + 1] ?? 0) + 1
            : Math.max(longest[i + 1]?.[j] ?? 0, row[j + 1] ?? 0)
    }
  const parts: DiffPart[] = []
  const push = (text: string, change: DiffPart['change']) => {
    const last = parts.at(-1)
    if (last?.change === change) parts[parts.length - 1] = { text: last.text + text, change }
    else parts.push({ text, change })
  }
  let i = 0
  let j = 0
  while (i < a.length || j < b.length) {
    const x = a[i]
    const y = b[j]
    if (x !== undefined && x === y) {
      push(x, 'same')
      i++
      j++
    } else if (
      y !== undefined &&
      (x === undefined || (longest[i]?.[j + 1] ?? 0) >= (longest[i + 1]?.[j] ?? 0))
    ) {
      push(y, 'new')
      j++
    } else if (x !== undefined) {
      push(x, 'gone')
      i++
    }
  }
  return parts
}

export interface SourceProblem {
  readonly line: number | null
  readonly id: string
  readonly message: string
}

export function sourceProblems(source: string): readonly SourceProblem[] {
  const ast = Markdoc.parse(source)
  return Markdoc.validate(ast, MARKDOC_CONFIG)
    .filter(({ error: { level } }) => level === 'error' || level === 'critical')
    .map(({ lines, error: { id, message } }) => ({
      line: lines[0] === undefined ? null : lines[0] + 1,
      id,
      message,
    }))
}

export function problemOfRefusal(read: Parsed<unknown>): SourceProblem | null {
  if (read.ok) return null
  const line = /^line (\d+)$/.exec(read.field)?.[1]
  return {
    line: line === undefined ? null : Number(line),
    id: 'compile',
    message: line === undefined ? `${read.field}: ${read.problem}` : read.problem,
  }
}

export function mergedCatalog(current: Catalog, imported: Catalog): Parsed<Catalog> {
  const merged: Record<string, CatalogEntry> = { ...current }
  let taken = 0
  for (const [hash, entry] of Object.entries(imported)) {
    const own = current[hash]
    if (!own || own.state === 'obsolete' || entry.state === 'obsolete' || entry.src !== own.src)
      continue
    const { prev_src, ...rest } = own
    const state = entry.tgt.trim() === '' ? 'untranslated' : entry.state
    merged[hash] =
      state === 'fuzzy' && prev_src !== undefined
        ? { ...rest, tgt: entry.tgt, state, prev_src }
        : { ...rest, tgt: entry.tgt, state }
    taken += 1
  }
  return taken === 0
    ? refused('po', 'The file holds no text of this item')
    : { ok: true, value: merged }
}
