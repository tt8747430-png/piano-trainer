import { useTranslation } from 'react-i18next'
import { useMemo } from 'react'
import { sectionKey } from '@/features/score-editor'
import { noteName, printedSymbol, type Key } from '@/shared/lib/music'
import { useEditorState } from './editor-context'
import { useSignatureFrom } from './use-signature-from'

export function useKeyNames() {
  const { t } = useTranslation('music')
  const tonic = (key: Key) => printedSymbol(noteName(key.tonic))
  return {
    full: (key: Key) => t(key.minor ? 'key.minor' : 'key.major', { tonic: tonic(key) }),
    short: (key: Key) => `${tonic(key)}${key.minor ? 'm' : ''}`,
  }
}

export const useKeyAt = () => {
  const at = useSignatureFrom()
  const draft = useEditorState((state) => state.draft)
  return useMemo(
    () => (at.song ? draft.key : sectionKey(draft, at.section)),
    [at.song, draft, at.section],
  )
}
