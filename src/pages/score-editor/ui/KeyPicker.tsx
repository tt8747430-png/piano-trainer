import type { ReactNode } from 'react'
import { sameKey, type Key } from '@/shared/lib/music'
import { KeySignaturePicker } from '@/shared/ui/pickers/KeySignaturePicker'
import { useScoreEditorContext } from '../model/editor-context'
import { useKeyAt } from '../model/use-key-at'
import { useSignatureFrom } from '../model/use-signature-from'

export function KeyPicker({ after }: { after?: ReactNode }) {
  const { actions } = useScoreEditorContext()
  const { from, song } = useSignatureFrom()
  const key = useKeyAt()
  const choose = (next: Key) =>
    sameKey(next, key) ||
    actions.dispatch(
      song ? { type: 'settings', key: next } : { type: 'sectionKey', bar: from, key: next },
    )
  return <KeySignaturePicker value={key} onChange={choose} after={after} atonal />
}
