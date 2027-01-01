import type { ContentKind } from '@/shared/api/content'
import type { ContentEditingPort } from '@/shared/api/content-editing'
import { KEY_TAKEN, type NetResult } from '@/shared/api/network'
import { slug } from '@/shared/lib'

const MOST_TRIES = 10

interface NewContent {
  readonly kind: ContentKind
  readonly name: string
  readonly fallback: string
  taken(id: string): boolean
  address?(id: string): string
  draft(id: string): Parameters<ContentEditingPort['create']>[2]
}

export async function createNamed(
  editing: ContentEditingPort,
  { kind, name, fallback, taken, address = (id) => id, draft }: NewContent,
): Promise<NetResult<string>> {
  const refused = new Set<string>()
  for (;;) {
    const id = slug(name, (each) => refused.has(each) || taken(each), fallback)
    const made = await editing.create(kind, address(id), draft(id))
    if (made.ok) return { ok: true, value: id }
    refused.add(id)
    if (made.code !== KEY_TAKEN || refused.size === MOST_TRIES) return made
  }
}
