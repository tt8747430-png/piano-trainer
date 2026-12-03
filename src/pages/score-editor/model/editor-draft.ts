import type { ReactNode } from 'react'
import type { DraftAct } from '@/features/edit-original'

/**
 * An original's draft in the editor (ADR 0116, R74's EditorDraft boards): where it stands, under the
 * song's name in ☰ and beside it on a laptop; its acts, the name menu's and ☰'s last groups; and the
 * questions they ask first.
 */
export interface EditorDraft {
  readonly status: ReactNode
  readonly acts: readonly DraftAct[]
  readonly dialogs: ReactNode
}
