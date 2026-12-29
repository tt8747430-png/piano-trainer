import { sameValue } from '../same-value'
import { isRecord } from '../saved'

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
  idLists: readonly string[] = [],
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
        ? idLists.includes(key)
          ? idsTogether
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

const recordOf = (value: unknown): Readonly<Record<string, unknown>> =>
  isRecord(value) ? value : {}

function byKey(newer: unknown, older: unknown, base: unknown): Record<string, unknown> {
  const [n, o, b] = [recordOf(newer), recordOf(older), recordOf(base)]
  const merged: Record<string, unknown> = {}
  for (const key of new Set([...Object.keys(n), ...Object.keys(o)])) {
    const newerChanged = !sameValue(n[key], b[key])
    const olderChanged = !sameValue(o[key], b[key])
    const from = olderChanged && (!newerChanged || !Object.hasOwn(n, key)) ? o : n
    if (Object.hasOwn(from, key)) merged[key] = from[key]
  }
  return merged
}

function byId(newer: unknown, older: unknown, base: unknown): unknown[] {
  const keyed = (list: unknown) =>
    Object.fromEntries(
      (Array.isArray(list) ? list : []).flatMap((item: unknown) => {
        const id = recordOf(item).id
        return typeof id === 'string' ? [[id, item]] : []
      }),
    )
  const merged = byKey(keyed(newer), keyed(older), keyed(base))
  const order = [...Object.keys(keyed(newer)), ...Object.keys(keyed(older))]
  return [...new Set(order)].flatMap((id) => (Object.hasOwn(merged, id) ? [merged[id]] : []))
}

const hasIds = (value: unknown): boolean =>
  Array.isArray(value) &&
  value.length > 0 &&
  value.every((item) => isRecord(item) && typeof item.id === 'string')

const listOf = (value: unknown): readonly unknown[] => (Array.isArray(value) ? value : [])

function idsTogether(newer: unknown, older: unknown, base: unknown): unknown {
  if (isRecord(newer) && isRecord(older)) {
    const known = recordOf(base)
    const kinds = new Set([...Object.keys(newer), ...Object.keys(older)])
    return Object.fromEntries(
      [...kinds].map((kind) => [kind, idsTogether(newer[kind], older[kind], known[kind])]),
    )
  }
  const [n, o, b] = [newer, older, base].map((each) => new Set(listOf(each)))
  return [...new Set([...listOf(newer), ...listOf(older)])].filter(
    (id) => (n?.has(id) && o?.has(id)) || !b?.has(id),
  )
}

function itemRule(mine: unknown, theirs: unknown): MergeRule | undefined {
  if (isRecord(mine) && isRecord(theirs)) return byKey
  const lists = Array.isArray(mine) && Array.isArray(theirs)
  return lists && (hasIds(mine) || hasIds(theirs)) ? byId : undefined
}
