import { sameKey, type Key } from '@piano/music'
import { MusicPicker } from '@piano/ui/music'
import { useEditorActions, useKeyAt, useSignatureFrom } from '@/features/edit-score'

export function ScoreKeyPalette() {
  const actions = useEditorActions()
  const { from } = useSignatureFrom()
  const key = useKeyAt()
  const choose = (next: Key) =>
    sameKey(next, key) || actions.dispatch({ type: 'barKey', bar: from, key: next })
  return <MusicPicker picks="key" look="palette" value={key} onChange={choose} atonal />
}
