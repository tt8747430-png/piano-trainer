import { useMemo } from 'react'
import { useStaffNames } from '@/entities/piece'
import { useHeadings } from './use-headings'
import { SongPrint } from './SongPrint'
import { arrangeDraft, useEditorState, useScoreEditorContext } from '@/features/edit-score'
import { ScoreLayoutShown } from './ScoreLayoutShown'

export function EditorPrint({ onDone }: { onDone: () => void }) {
  const { meta, view } = useScoreEditorContext()
  const draft = useEditorState((state) => state.draft)
  const performance = useMemo(() => arrangeDraft(draft), [draft])
  const staffNames = useStaffNames(draft.staves)
  const headings = useHeadings(draft)
  return (
    <ScoreLayoutShown layout={draft.layouts.score} notation={draft.notation} styles={draft.styles}>
      <SongPrint
        view="sheet"
        title={meta.title}
        performance={performance}
        headings={headings}
        tempo={draft.tempo}
        sheet={{
          view: {
            chordSymbols: view.chordSymbols,
            lyrics: view.lyrics,
            hidden: view.hidden,
          },
          piano: !draft.leadSheet,
          staffNames,
          fingers: view.fingers,
          names: false,
          positions: false,
        }}
        onDone={onDone}
      />
    </ScoreLayoutShown>
  )
}
