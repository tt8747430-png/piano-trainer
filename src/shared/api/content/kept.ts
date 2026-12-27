import type { Parsed } from '@/shared/lib/schema'
import type { ContentItem } from './cache'
import type { ContentKind } from './content-kind'

export interface ContentRefusal {
  readonly kind: ContentKind
  readonly id: string
  readonly field: string
  readonly problem: string
}

export interface KeptContent {
  readonly revision: number
  ids(kind: ContentKind): readonly string[]
  read<T>(kind: ContentKind, id: string, parse: (body: unknown) => Parsed<T>): T | undefined
}

let revision = 0
let bodies: ReadonlyMap<string, unknown> = new Map()
let byKind: ReadonlyMap<ContentKind, readonly string[]> = new Map()
let refuse: (refusal: ContentRefusal) => void = () => undefined
let refused = new Set<string>()

const keyOf = (kind: ContentKind, id: string) => `${kind} ${id}`

export function keepContent(
  items: readonly ContentItem[],
  onRefused: (refusal: ContentRefusal) => void = () => undefined,
): void {
  bodies = new Map(items.map((item) => [keyOf(item.kind, item.id), item.body]))
  const ids = new Map<ContentKind, string[]>()
  for (const item of items) ids.set(item.kind, [...(ids.get(item.kind) ?? []), item.id])
  byKind = ids
  refuse = onRefused
  refused = new Set()
  revision += 1
}

export function keptContent(): KeptContent {
  const held = bodies
  const kinds = byKind
  const told = refused
  const tell = refuse
  return {
    revision,
    ids: (kind) => kinds.get(kind) ?? [],
    read: (kind, id, parse) => {
      const key = keyOf(kind, id)
      if (!held.has(key)) return undefined
      const parsed = parse(held.get(key))
      if (parsed.ok) return parsed.value
      if (!told.has(key)) {
        told.add(key)
        tell({ kind, id, field: parsed.field, problem: parsed.problem })
      }
      return undefined
    },
  }
}
