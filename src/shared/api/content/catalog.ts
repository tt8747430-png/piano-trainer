import type { Parsed } from '@/shared/lib/schema'
import { bundledContent } from './bundled'
import { keptContent } from './kept'
import type { ContentKind } from './content-kind'

export function contentRow<T>(
  kind: ContentKind,
  id: string,
  parse: (body: unknown) => Parsed<T>,
): T | undefined {
  return keptContent().read(kind, id, parse) ?? bundledContent().read(kind, id, parse)
}

export const contentIds = (kind: ContentKind): readonly string[] => [
  ...new Set([...bundledContent().ids(kind), ...keptContent().ids(kind)]),
]

export function contentOfKind<T>(
  kind: ContentKind,
  parse: (id: string, body: unknown) => Parsed<T>,
): readonly T[] {
  return contentIds(kind).flatMap((id) => {
    const value = contentRow(kind, id, (body) => parse(id, body))
    return value === undefined ? [] : [value]
  })
}

export function perContentRevision<T>(build: () => T): () => T {
  let built: { readonly revision: number; readonly value: T } | undefined
  return () => {
    const { revision } = keptContent()
    if (built?.revision !== revision) built = { revision, value: build() }
    return built.value
  }
}
