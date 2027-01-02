import { sameValue } from '../same-value'
import { isRecord, listOf, recordOf } from '../saved'

export interface SyncDocument {
  readonly id: string
  readonly data: Readonly<Record<string, unknown>>
  readonly updatedAt: string
  readonly deleted: boolean
}

type MergeRule = (newer: unknown, older: unknown, base: unknown) => unknown

export function mergeDocuments(
  mine: SyncDocument,
  theirs: SyncDocument,
  base: SyncDocument,
  joinedFields: readonly string[] = [],
): SyncDocument {
  const updatedAt = mine.updatedAt >= theirs.updatedAt ? mine.updatedAt : theirs.updatedAt
  const changed = (side: SyncDocument) => !sameValue(side.data, base.data)
  if (mine.deleted !== theirs.deleted) {
    const [gone, kept] = mine.deleted ? [mine, theirs] : [theirs, mine]
    return { ...(changed(kept) ? kept : gone), updatedAt }
  }
  const [newer, older] = mine.updatedAt >= theirs.updatedAt ? [mine, theirs] : [theirs, mine]
  const data: Record<string, unknown> = {}
  for (const key of new Set([...Object.keys(mine.data), ...Object.keys(theirs.data)])) {
    const mineChanged = !sameValue(mine.data[key], base.data[key])
    const theirsChanged = !sameValue(theirs.data[key], base.data[key])
    const rule =
      mineChanged && theirsChanged
        ? joinedFields.includes(key)
          ? joined
          : itemRule(mine.data[key], theirs.data[key])
        : undefined
    if (rule) {
      data[key] = rule(newer.data[key], older.data[key], base.data[key])
      continue
    }
    const from = mineChanged && theirsChanged ? newer : mineChanged ? mine : theirs
    if (Object.hasOwn(from.data, key)) data[key] = from.data[key]
  }
  return { id: mine.id, data, updatedAt, deleted: mine.deleted }
}

const takesNewer: MergeRule = (newer) => newer

function byKey(
  newer: unknown,
  older: unknown,
  base: unknown,
  both = takesNewer,
): Record<string, unknown> {
  const [n, o, b] = [recordOf(newer), recordOf(older), recordOf(base)]
  const merged: Record<string, unknown> = {}
  for (const key of new Set([...Object.keys(n), ...Object.keys(o)])) {
    const newerChanged = !sameValue(n[key], b[key])
    const olderChanged = !sameValue(o[key], b[key])
    if (newerChanged && olderChanged && Object.hasOwn(n, key) && Object.hasOwn(o, key)) {
      merged[key] = both(n[key], o[key], b[key])
      continue
    }
    const from = olderChanged && (!newerChanged || !Object.hasOwn(n, key)) ? o : n
    if (Object.hasOwn(from, key)) merged[key] = from[key]
  }
  return merged
}

const fieldsInOrder = (_key: string, value: unknown): unknown =>
  isRecord(value)
    ? Object.fromEntries(Object.entries(value).toSorted(([a], [b]) => (a < b ? -1 : 1)))
    : value

function keyOf(item: unknown): string {
  const { id } = recordOf(item)
  return typeof id === 'string' ? id : JSON.stringify(item, fieldsInOrder)
}

function joinedOrder(
  newer: readonly string[],
  older: readonly string[],
  base: readonly string[],
): string[] {
  const before = new Set(base)
  const moved = (side: readonly string[]) => {
    const here = new Set(side)
    return !sameValue(
      side.filter((id) => before.has(id)),
      base.filter((id) => here.has(id)),
    )
  }
  const inOrder = moved(older) && !moved(newer) ? [...older, ...newer] : [...newer, ...older]
  return [...new Set(inOrder)]
}

export function joinedIds(
  newer: readonly string[],
  older: readonly string[],
  base: readonly string[],
): string[] {
  if (sameValue(newer, base)) return [...older]
  const [here, there, before] = [new Set(newer), new Set(older), new Set(base)]
  return joinedOrder(newer, older, base).filter(
    (id) => (here.has(id) && there.has(id)) || !before.has(id),
  )
}

function byId(newer: unknown, older: unknown, base: unknown, both = takesNewer): unknown[] {
  const keyed = (list: unknown) => new Map(listOf(list).map((item) => [keyOf(item), item]))
  const [n, o, b] = [keyed(newer), keyed(older), keyed(base)]
  const merged = byKey(Object.fromEntries(n), Object.fromEntries(o), Object.fromEntries(b), both)
  return joinedOrder([...n.keys()], [...o.keys()], [...b.keys()]).flatMap((id) =>
    Object.hasOwn(merged, id) ? [merged[id]] : [],
  )
}

const hasIds = (value: unknown): boolean =>
  Array.isArray(value) &&
  value.length > 0 &&
  value.every((item) => isRecord(item) && typeof item.id === 'string')

function joined(newer: unknown, older: unknown, base: unknown): unknown {
  if (isRecord(newer) && isRecord(older)) return byKey(newer, older, base, joined)
  return Array.isArray(newer) && Array.isArray(older) ? byId(newer, older, base, joined) : newer
}

function itemRule(mine: unknown, theirs: unknown): MergeRule | undefined {
  if (isRecord(mine) && isRecord(theirs)) return byKey
  const lists = Array.isArray(mine) && Array.isArray(theirs)
  return lists && (hasIds(mine) || hasIds(theirs)) ? byId : undefined
}
