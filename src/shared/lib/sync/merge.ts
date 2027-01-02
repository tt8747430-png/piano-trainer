import { sameValue } from '../same-value'
import { isRecord, listOf, recordOf } from '../saved'

export interface SyncDocument {
  readonly id: string
  readonly data: Readonly<Record<string, unknown>>
  readonly updatedAt: string
  readonly deleted: boolean
  readonly trail?: Readonly<Record<string, number>>
}

type MergeRule = (newer: unknown, older: unknown, base: unknown) => unknown

export interface MergeRules {
  readonly joinedFields?: readonly string[]
  readonly apart?: Readonly<Record<string, readonly string[]>>
}

export function mergeDocuments(
  mine: SyncDocument,
  theirs: SyncDocument,
  base: SyncDocument,
  { joinedFields = [], apart = {} }: MergeRules = {},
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
    const [now, then] = [newer.data[key], older.data[key]]
    const [n, o] = [now ?? emptyAs(then), then ?? emptyAs(now)]
    const rule =
      mineChanged && theirsChanged
        ? joinedFields.includes(key)
          ? joined
          : itemRule(n, o, apart[key])
        : undefined
    if (rule) {
      data[key] = rule(n, o, base.data[key])
      continue
    }
    const from = mineChanged && theirsChanged ? newer : mineChanged ? mine : theirs
    if (Object.hasOwn(from.data, key)) data[key] = from.data[key]
  }
  return { id: mine.id, data, updatedAt, deleted: mine.deleted }
}

const emptyAs = (other: unknown): unknown =>
  Array.isArray(other) ? [] : isRecord(other) ? {} : undefined

const takesNewer: MergeRule = (newer, older) => (newer === undefined ? older : newer)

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
    if (newerChanged && olderChanged) {
      const kept = both(n[key], o[key], b[key])
      if (kept !== undefined) merged[key] = kept
      continue
    }
    const from = olderChanged ? o : n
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
  if (Array.isArray(newer) && Array.isArray(older)) return byId(newer, older, base, joined)
  const list = newer === undefined ? older : older === undefined ? newer : undefined
  if (!Array.isArray(list)) return takesNewer(newer, older, base)
  const left = byId(newer, older, base, joined)
  return left.length > 0 ? left : undefined
}

function partsApart(fields: readonly string[]): MergeRule {
  const parts = (item: unknown) => {
    const rest = { ...recordOf(item) }
    const own: Record<string, unknown> = {}
    for (const field of fields) {
      if (Object.hasOwn(rest, field)) own[field] = rest[field]
      delete rest[field]
    }
    return { own, rest }
  }
  return (newer, older, base) => {
    if (newer === undefined || older === undefined) return takesNewer(newer, older, base)
    const [n, o, b] = [parts(newer), parts(older), parts(base)]
    return { ...(sameValue(n.rest, b.rest) ? o.rest : n.rest), ...byKey(n.own, o.own, b.own) }
  }
}

function itemRule(
  mine: unknown,
  theirs: unknown,
  apart: readonly string[] = [],
): MergeRule | undefined {
  const both = apart.length > 0 ? partsApart(apart) : takesNewer
  if (isRecord(mine) && isRecord(theirs))
    return (newer, older, base) => byKey(newer, older, base, both)
  const lists = Array.isArray(mine) && Array.isArray(theirs)
  return lists && (hasIds(mine) || hasIds(theirs))
    ? (newer, older, base) => byId(newer, older, base, both)
    : undefined
}
