import snapshot from 'virtual:content-snapshot'
import type { Parsed } from '@/shared/lib/schema'
import { isContentItem, type ContentItem } from './cache'
import type { ContentKind } from './content-kind'

export interface BundledContent {
  ids(kind: ContentKind): readonly string[]
  version(kind: ContentKind, id: string): string | undefined
  read<T>(kind: ContentKind, id: string, parse: (body: unknown) => Parsed<T>): T | undefined
}

const keyOf = (kind: ContentKind, id: string) => `${kind} ${id}`

export function bundledContentOf(items: readonly ContentItem[]): BundledContent {
  const held = new Map(items.map((item) => [keyOf(item.kind, item.id), item]))
  const ids = new Map<ContentKind, string[]>()
  for (const item of items) ids.set(item.kind, [...(ids.get(item.kind) ?? []), item.id])
  return {
    ids: (kind) => ids.get(kind) ?? [],
    version: (kind, id) => held.get(keyOf(kind, id))?.version,
    read: (kind, id, parse) => {
      const item = held.get(keyOf(kind, id))
      if (!item) return undefined
      const parsed = parse(item.body)
      if (parsed.ok) return parsed.value
      throw new Error(
        `The bundled ${kind} ${id} is refused at ${parsed.field || 'the row'}: ${parsed.problem}. Run npm run content.`,
      )
    },
  }
}

const itemsOf = (rows: unknown): readonly ContentItem[] =>
  Array.isArray(rows) ? rows.filter(isContentItem) : []

const FIRST = itemsOf(snapshot)
let bundled = bundledContentOf(FIRST)
let arriving: Promise<void> | undefined

export const bundledContent = (): BundledContent => bundled

async function bringLessonTexts(): Promise<void> {
  const { default: rows } = await import('virtual:lesson-texts')
  const texts = new Map(itemsOf(rows).map((item) => [keyOf(item.kind, item.id), item]))
  bundled = bundledContentOf(FIRST.map((item) => texts.get(keyOf(item.kind, item.id)) ?? item))
}

export function lessonTextsReady(): Promise<void> {
  arriving ??= bringLessonTexts().catch((thrown: unknown) => {
    arriving = undefined
    throw thrown
  })
  return arriving
}
