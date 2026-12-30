import { useMemo } from 'react'
import { proofread, useEditorState, type ProofIssue } from '@/features/edit-score'

export function useProofIssues(): readonly ProofIssue[] {
  const draft = useEditorState((state) => state.draft)
  return useMemo(() => proofread(draft), [draft])
}
