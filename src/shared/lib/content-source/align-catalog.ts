import type { Parsed } from '@/shared/lib/schema'
import { alignSegments, type Catalog } from './catalog'
import { extractSegments } from './read-source'

export function alignCatalog(
  oldSource: string,
  newSource: string,
  catalog: Catalog,
): Parsed<Catalog> {
  const previous = extractSegments(oldSource)
  if (!previous.ok) return previous
  const next = extractSegments(newSource)
  if (!next.ok) return next
  return { ok: true, value: alignSegments(previous.value, next.value, catalog) }
}
