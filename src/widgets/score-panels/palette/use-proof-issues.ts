import { useMemo } from 'react'
import { usePieces } from '@/entities/piece'
import {
  proofId,
  proofread,
  useEditorState,
  useMovementKey,
  type ProofIssue,
} from '@/features/edit-score'

const NONE: readonly string[] = []

export function useProofIssues(): {
  readonly open: readonly ProofIssue[]
  readonly ignored: readonly ProofIssue[]
} {
  const draft = useEditorState((state) => state.draft)
  const movement = useMovementKey()
  const left = usePieces((state) => state.ignoredIssues?.[movement] ?? NONE)
  return useMemo(() => {
    const isLeft = (issue: ProofIssue) => left.includes(proofId(issue))
    const all = proofread(draft)
    return { open: all.filter((issue) => !isLeft(issue)), ignored: all.filter(isLeft) }
  }, [draft, left])
}
