import type { ReactNode } from 'react'
import type { DraftAct } from '@/features/edit-original'

export interface EditorDraft {
  readonly status: ReactNode
  readonly acts: readonly DraftAct[]
  readonly dialogs: ReactNode
}
