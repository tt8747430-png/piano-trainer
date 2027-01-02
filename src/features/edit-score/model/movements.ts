import {
  addFlow,
  barsOf,
  flowOf,
  deleteFlow,
  focusFlow,
  moveFlow,
  readDraft,
  renameFlow,
  setFlowPlayers,
  splitFlow,
  writeDraft,
  type Draft,
  type FlowId,
  type PieceMusic,
  type PlayerId,
} from '@/entities/piece'

export type MovementEdit =
  | { readonly kind: 'show'; readonly id: FlowId }
  | { readonly kind: 'add' }
  | { readonly kind: 'split'; readonly bar: number }
  | { readonly kind: 'rename'; readonly id: FlowId; readonly title: string }
  | {
      readonly kind: 'players'
      readonly id: FlowId
      readonly players: readonly PlayerId[] | undefined
    }
  | { readonly kind: 'delete'; readonly id: FlowId }
  | { readonly kind: 'move'; readonly id: FlowId; readonly by: -1 | 1 }

function edited(music: PieceMusic, edit: MovementEdit): PieceMusic {
  switch (edit.kind) {
    case 'show':
      return focusFlow(music, edit.id)
    case 'add':
      return addFlow(music)
    case 'split':
      return edit.bar > 0 ? splitFlow(music, edit.bar) : music
    case 'rename':
      return renameFlow(music, edit.id, edit.title)
    case 'players':
      return setFlowPlayers(music, edit.id, edit.players)
    case 'delete':
      return deleteFlow(music, edit.id)
    case 'move':
      return moveFlow(music, edit.id, edit.by)
  }
}

export const movesCaret = (draft: Draft, edit: MovementEdit): boolean =>
  edit.kind === 'delete'
    ? edit.id === flowOf(draft).id
    : edit.kind !== 'rename' && edit.kind !== 'move' && edit.kind !== 'players'

export function editMovements(draft: Draft, edit: MovementEdit): Draft {
  const music = writeDraft(draft)
  const next = edited(music, edit)
  if (next === music) return draft
  const read = readDraft(next)
  if (edit.kind !== 'split') return draft.moved ? { ...read, moved: draft.moved } : read
  const start = barsOf(draft)[edit.bar]?.start ?? 0
  const split = { from: flowOf(draft).id, to: flowOf(read).id, start }
  return { ...read, moved: [...(draft.moved ?? []), split] }
}
