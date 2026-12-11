import type { ContentItem } from './cache'
import type { ContentKind } from './port'

let revision = 0
let bodies: ReadonlyMap<string, unknown> = new Map()
let byKind: ReadonlyMap<ContentKind, readonly string[]> = new Map()

export function keepContent(items: readonly ContentItem[]): void {
  bodies = new Map(items.map((item) => [`${item.kind} ${item.id}`, item.body]))
  const ids = new Map<ContentKind, string[]>()
  for (const item of items) ids.set(item.kind, [...(ids.get(item.kind) ?? []), item.id])
  byKind = ids
  revision += 1
}

export function keptContent(): {
  readonly revision: number
  body(kind: ContentKind, id: string): unknown
  ids(kind: ContentKind): readonly string[]
} {
  const held = bodies
  const kinds = byKind
  return {
    revision,
    body: (kind, id) => held.get(`${kind} ${id}`),
    ids: (kind) => kinds.get(kind) ?? [],
  }
}
