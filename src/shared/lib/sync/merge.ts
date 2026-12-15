import { isRecord } from '../saved'

export interface SyncDocument {
  readonly id: string
  readonly data: Readonly<Record<string, unknown>>
  readonly updatedAt: string
  readonly deleted: boolean
}

export type MergeRule = (mine: unknown, theirs: unknown, base: unknown) => unknown

export interface MergeRules {
  readonly both?: Readonly<Record<string, MergeRule>>
}

function sameValue(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true
  if (typeof a !== 'object' || typeof b !== 'object' || a === null || b === null) return false
  if (Array.isArray(a) !== Array.isArray(b)) return false
  const entries = Object.entries(a)
  const theirs = new Map(Object.entries(b))
  if (entries.length !== theirs.size) return false
  return entries.every(([key, value]) => Object.hasOwn(b, key) && sameValue(value, theirs.get(key)))
}

export function mergeDocuments(
  mine: SyncDocument,
  theirs: SyncDocument,
  base: SyncDocument,
  { both = {} }: MergeRules = {},
): { document: SyncDocument; clash: boolean } {
  const updatedAt = mine.updatedAt >= theirs.updatedAt ? mine.updatedAt : theirs.updatedAt
  const changed = (side: SyncDocument) => !sameValue(side.data, base.data)
  if (mine.deleted !== theirs.deleted) {
    const [gone, kept] = mine.deleted ? [mine, theirs] : [theirs, mine]
    return changed(kept)
      ? { document: { ...kept, updatedAt }, clash: true }
      : { document: { ...gone, updatedAt }, clash: false }
  }
  const newer = mine.updatedAt >= theirs.updatedAt ? mine : theirs
  const data: Record<string, unknown> = {}
  for (const key of new Set([...Object.keys(mine.data), ...Object.keys(theirs.data)])) {
    const mineChanged = !sameValue(mine.data[key], base.data[key])
    const theirsChanged = !sameValue(theirs.data[key], base.data[key])
    const rule =
      mineChanged && theirsChanged
        ? (both[key] ?? itemRule(mine.data[key], theirs.data[key]))
        : undefined
    if (rule) {
      data[key] = rule(mine.data[key], theirs.data[key], base.data[key])
      continue
    }
    const from = mineChanged && theirsChanged ? newer : mineChanged ? mine : theirs
    if (Object.hasOwn(from.data, key)) data[key] = from.data[key]
  }
  return { document: { id: mine.id, data, updatedAt, deleted: mine.deleted }, clash: false }
}

const recordOf = (value: unknown): Readonly<Record<string, unknown>> =>
  isRecord(value) ? value : {}

export function byKey(mine: unknown, theirs: unknown, base: unknown): Record<string, unknown> {
  const [m, t, b] = [recordOf(mine), recordOf(theirs), recordOf(base)]
  const merged: Record<string, unknown> = {}
  for (const key of new Set([...Object.keys(m), ...Object.keys(t)])) {
    const mineChanged = !sameValue(m[key], b[key])
    const theirsChanged = !sameValue(t[key], b[key])
    const from = mineChanged ? m : theirsChanged ? t : m
    if (Object.hasOwn(from, key)) merged[key] = from[key]
    else if (mineChanged && theirsChanged && Object.hasOwn(t, key)) merged[key] = t[key]
  }
  return merged
}

export function byId(mine: unknown, theirs: unknown, base: unknown): unknown[] {
  const keyed = (list: unknown) =>
    Object.fromEntries(
      (Array.isArray(list) ? list : []).flatMap((item: unknown) => {
        const id = recordOf(item).id
        return typeof id === 'string' ? [[id, item]] : []
      }),
    )
  const merged = byKey(keyed(mine), keyed(theirs), keyed(base))
  const order = [...Object.keys(keyed(mine)), ...Object.keys(keyed(theirs))]
  return [...new Set(order)].flatMap((id) => (Object.hasOwn(merged, id) ? [merged[id]] : []))
}

const hasIds = (value: unknown): boolean =>
  Array.isArray(value) &&
  value.length > 0 &&
  value.every((item) => isRecord(item) && typeof item.id === 'string')

function itemRule(mine: unknown, theirs: unknown): MergeRule | undefined {
  if (isRecord(mine) && isRecord(theirs)) return byKey
  const lists = Array.isArray(mine) && Array.isArray(theirs)
  return lists && (hasIds(mine) || hasIds(theirs)) ? byId : undefined
}
