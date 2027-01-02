import { segment, type Segment } from './segment'

export type EntryState = 'translated' | 'fuzzy' | 'untranslated' | 'obsolete'

export interface CatalogEntry {
  readonly context: string
  readonly src: string
  readonly tgt: string
  readonly state: EntryState
  readonly prev_src?: string
}

export type Catalog = Readonly<Record<string, CatalogEntry>>

export function segmentsInOrder() {
  const met = new Map<string, number>()
  return (
    context: string,
    src: string,
    apart: (first: Segment, again: Segment) => boolean,
  ): Segment => {
    const first = segment(context, src)
    const nth = (met.get(first.hash) ?? 0) + 1
    met.set(first.hash, nth)
    if (nth === 1) return first
    const again = segment(`${context} ${nth}`, src)
    return apart(first, again) ? again : first
  }
}

export function segmentsIn(catalog: Catalog): (context: string, src: string) => Segment {
  const next = segmentsInOrder()
  const isHeld = (_: Segment, { hash }: Segment) => {
    const entry = catalog[hash]
    return entry !== undefined && entry.state !== 'obsolete'
  }
  return (context, src) => next(context, src, isHeld)
}

export interface Catalogs {
  readonly ru: Catalog
}

export type Language = keyof Catalogs

export const LANGUAGES: readonly Language[] = ['ru']

export const FUZZY_AT_LEAST = 0.75

function commonLength(a: readonly string[], b: readonly string[]): number {
  let previous = new Array<number>(b.length + 1).fill(0)
  for (const x of a) {
    const row = [0]
    for (let j = 0; j < b.length; j++) {
      const diagonal = previous[j] ?? 0
      row.push(x === b[j] ? diagonal + 1 : Math.max(previous[j + 1] ?? 0, row[j] ?? 0))
    }
    previous = row
  }
  return previous[b.length] ?? 0
}

export function similarity(a: string, b: string): number {
  const left = [...a]
  const right = [...b]
  const total = left.length + right.length
  if (total === 0) return 1
  if ((2 * Math.min(left.length, right.length)) / total < FUZZY_AT_LEAST) return 0
  return (2 * commonLength(left, right)) / total
}

interface Candidate {
  readonly entry: CatalogEntry
  readonly at: number | null
}

interface Lent {
  readonly entry: CatalogEntry
  readonly score: number
  readonly samePlace: boolean
  readonly distance: number
}

function closest(src: string, at: number, candidates: readonly Candidate[]): CatalogEntry | null {
  const lent = candidates.flatMap(({ entry, at: was }): Lent[] => {
    const score = similarity(src, entry.src)
    if (score < FUZZY_AT_LEAST) return []
    const distance = was === null ? Number.POSITIVE_INFINITY : Math.abs(was - at)
    return [{ entry, score, samePlace: distance === 0, distance }]
  })
  const [best] = lent.sort(
    (a, b) =>
      Number(b.samePlace) - Number(a.samePlace) || b.score - a.score || a.distance - b.distance,
  )
  return best?.entry ?? null
}

const kept = (entry: CatalogEntry, src: string): CatalogEntry => {
  if (entry.state !== 'obsolete') return { ...entry, src }
  const state =
    entry.tgt === '' ? 'untranslated' : entry.prev_src === undefined ? 'translated' : 'fuzzy'
  return { ...entry, src, state }
}

export function alignSegments(
  previous: readonly Segment[],
  next: readonly Segment[],
  catalog: Catalog,
): Catalog {
  const lending = (entry: CatalogEntry | undefined): entry is CatalogEntry =>
    entry !== undefined && entry.tgt !== '' && entry.state !== 'untranslated'
  const candidates: Candidate[] = [
    ...previous.flatMap(({ hash }, at) => {
      const entry = catalog[hash]
      return lending(entry) ? [{ entry, at }] : []
    }),
    ...Object.values(catalog).flatMap((entry) =>
      entry.state === 'obsolete' && lending(entry) ? [{ entry, at: null }] : [],
    ),
  ]
  const aligned = new Map<string, CatalogEntry>()
  next.forEach(({ hash, context, src }, at) => {
    if (aligned.has(hash)) return
    const same = catalog[hash]
    if (same) {
      aligned.set(hash, kept(same, src))
      return
    }
    const near = closest(src, at, candidates)
    aligned.set(
      hash,
      near
        ? { context, src, tgt: near.tgt, state: 'fuzzy', prev_src: near.prev_src ?? near.src }
        : { context, src, tgt: '', state: 'untranslated' },
    )
  })
  for (const [hash, entry] of Object.entries(catalog))
    if (!aligned.has(hash) && entry.tgt !== '') aligned.set(hash, { ...entry, state: 'obsolete' })
  return Object.fromEntries(aligned)
}
