import type { ReactNode } from 'react'
import type { DraftAct } from '@/features/edit-score'

export interface EditorDraft {
  readonly status: ReactNode
  readonly acts: readonly DraftAct[]
  readonly versions: ReactNode
}
