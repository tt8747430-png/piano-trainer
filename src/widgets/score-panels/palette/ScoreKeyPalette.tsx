import type { ReactNode } from 'react'
import { sameKey, type Key } from '@piano/music'
import { MusicPicker } from '@piano/ui/music'
import { useScoreEditorContext, useKeyAt, useSignatureFrom } from '@/features/edit-score'

export function ScoreKeyPalette({ after }: { after?: ReactNode }) {
  const { actions } = useScoreEditorContext()
  const { from, song } = useSignatureFrom()
  const key = useKeyAt()
  const choose = (next: Key) =>
    sameKey(next, key) ||
    actions.dispatch(
      song ? { type: 'settings', key: next } : { type: 'barKey', bar: from, key: next },
    )
  return (
    <MusicPicker picks="key" look="palette" value={key} onChange={choose} after={after} atonal />
  )
}
