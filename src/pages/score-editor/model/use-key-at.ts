import { useMemo } from 'react'
import { sectionKey } from '@/features/edit-score'
import { useEditorState } from './editor-context'
import { useSignatureFrom } from './use-signature-from'

export const useKeyAt = () => {
  const at = useSignatureFrom()
  const draft = useEditorState((state) => state.draft)
  return useMemo(
    () => (at.song ? draft.key : sectionKey(draft, at.section)),
    [at.song, draft, at.section],
  )
}
