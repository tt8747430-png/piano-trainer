import type { Parsed } from '@/shared/lib/schema'
import { bundledContent } from './bundled'
import { keptContent } from './kept'
import type { ContentKind } from './content-kind'

export function contentOfKind<T>(
  kind: ContentKind,
  parse: (id: string, body: unknown) => Parsed<T>,
): readonly T[] {
  const kept = keptContent()
  const bundled = bundledContent()
  const ids = [...new Set([...bundled.ids(kind), ...kept.ids(kind)])]
  return ids.flatMap((id) => {
    const read = (body: unknown) => parse(id, body)
    const value = kept.read(kind, id, read) ?? bundled.read(kind, id, read)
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
