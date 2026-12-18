import { useMemo } from 'react'
import { barKey } from '@/entities/piece'
import { useEditorState } from './editor-context'
import { useSignatureFrom } from './use-signature-from'

export const useKeyAt = () => {
  const at = useSignatureFrom()
  const draft = useEditorState((state) => state.draft)
  return useMemo(() => (at.song ? draft.key : barKey(draft, at.from)), [at.song, draft, at.from])
}
