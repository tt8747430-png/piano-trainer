import { useMemo, type ReactNode } from 'react'
import {
  EditorControlsContext,
  EditorScreenContext,
  type ScoreEditorValue,
} from '../model/editor-context'

export function ScoreEditorContext({
  value: { store, actions, takes, heard, transport, view, meta },
  children,
}: {
  value: ScoreEditorValue
  children: ReactNode
}) {
  const controls = useMemo(() => ({ store, actions }), [store, actions])
  const screen = useMemo(
    () => ({ takes, heard, transport, view, meta }),
    [takes, heard, transport, view, meta],
  )
  return (
    <EditorControlsContext value={controls}>
      <EditorScreenContext value={screen}>{children}</EditorScreenContext>
    </EditorControlsContext>
  )
}
