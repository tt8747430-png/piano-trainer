import { barNumber, useEditorState, useScoreEditorContext } from '@/features/edit-score'
import { RecordingBar } from '@/widgets/player'

export function EditorRecordingBar() {
  const { takes } = useScoreEditorContext()
  const draft = useEditorState((state) => state.draft)
  if (takes.stage === 'idle') return null
  return (
    <RecordingBar
      progress={takes.progress}
      barNumber={(into) => barNumber(draft, takes.fromBar - 1 + into)}
      onStop={takes.stop}
    />
  )
}
