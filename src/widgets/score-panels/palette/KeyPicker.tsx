import type { ReactNode } from 'react'
import { sameKey, type Key } from '@/shared/lib/music'
import { KeySignaturePicker } from '@/shared/ui/pickers/KeySignaturePicker'
import { useScoreEditorContext, useKeyAt, useSignatureFrom } from '@/features/edit-score'

export function KeyPicker({ after }: { after?: ReactNode }) {
  const { actions } = useScoreEditorContext()
  const { from, song } = useSignatureFrom()
  const key = useKeyAt()
  const choose = (next: Key) =>
    sameKey(next, key) ||
    actions.dispatch(
      song ? { type: 'settings', key: next } : { type: 'barKey', bar: from, key: next },
    )
  return <KeySignaturePicker value={key} onChange={choose} after={after} atonal />
}
