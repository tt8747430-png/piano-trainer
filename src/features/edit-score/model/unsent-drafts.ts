import type { ContentKind } from '@/shared/api/content'
import type { ContentEditingPort } from '@/shared/api/content-editing'

type Written = Parameters<ContentEditingPort['saveDraft']>[2]

interface Unsent {
  readonly editing: ContentEditingPort
  readonly kind: ContentKind
  readonly id: string
  readonly draft: Written
}

const waiting = new Map<string, Unsent>()
const keyOf = (kind: ContentKind, id: string) => `${kind}/${id}`

function warn(event: BeforeUnloadEvent) {
  event.preventDefault()
}

function watch() {
  if (waiting.size > 0) {
    window.addEventListener('online', sendAll)
    window.addEventListener('beforeunload', warn)
  } else {
    window.removeEventListener('online', sendAll)
    window.removeEventListener('beforeunload', warn)
  }
}

async function send(unsent: Unsent) {
  const result = await unsent.editing.saveDraft(unsent.kind, unsent.id, unsent.draft)
  if (!result.ok && !waiting.has(keyOf(unsent.kind, unsent.id))) keepUnsent(unsent)
}

function sendAll() {
  const all = [...waiting.values()]
  waiting.clear()
  watch()
  for (const unsent of all) void send(unsent)
}

export function keepUnsent(unsent: Unsent): void {
  waiting.set(keyOf(unsent.kind, unsent.id), unsent)
  watch()
}

export function takeUnsent(
  editing: ContentEditingPort,
  kind: ContentKind,
  id: string,
): Written | undefined {
  const unsent = waiting.get(keyOf(kind, id))
  if (unsent?.editing !== editing) return undefined
  waiting.delete(keyOf(kind, id))
  watch()
  return unsent.draft
}
