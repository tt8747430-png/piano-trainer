import type { ContentKind } from '@/shared/api/content'
import type { ContentDraft, ContentEditingPort } from '@/shared/api/content-editing'
import { createInTurn, type InTurn } from '@/shared/lib'

interface Unsent {
  readonly editing: ContentEditingPort
  readonly kind: ContentKind
  readonly id: string
  readonly draft: ContentDraft
  readonly after: readonly string[]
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

const turns = new WeakMap<ContentEditingPort, Map<string, InTurn>>()

export function draftTurn(editing: ContentEditingPort, kind: ContentKind, id: string): InTurn {
  const all = turns.get(editing) ?? new Map<string, InTurn>()
  turns.set(editing, all)
  const turn = all.get(keyOf(kind, id)) ?? createInTurn()
  all.set(keyOf(kind, id), turn)
  return turn
}

const send = ({ editing, kind, id, draft, after }: Unsent) =>
  draftTurn(
    editing,
    kind,
    id,
  )(async () => {
    const result = await editing.saveDraft(kind, id, draft, after)
    if (!result.ok && !waiting.has(keyOf(kind, id))) keepUnsent({ editing, kind, id, draft, after })
  })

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
): Pick<Unsent, 'draft' | 'after'> | undefined {
  const unsent = waiting.get(keyOf(kind, id))
  if (unsent?.editing !== editing) return undefined
  waiting.delete(keyOf(kind, id))
  watch()
  return unsent
}
