import { useMemo } from 'react'
import { sheetHeader, useSaidHeader, useStaffNames } from '@/entities/piece'
import { useHeadings } from './use-headings'
import { useLaidOut } from './use-laid-out'
import { SongPrint } from './SongPrint'
import { arrangeDraft, useEditorState, useScoreEditorContext } from '@/features/edit-score'
import { ScoreLayoutShown } from './ScoreLayoutShown'

export function EditorPrint({ onDone }: { onDone: () => void }) {
  const { meta, view } = useScoreEditorContext()
  const draft = useEditorState((state) => state.draft)
  const performance = useMemo(() => arrangeDraft(draft), [draft])
  const staffNames = useStaffNames(draft.staves)
  const credits = sheetHeader(draft, useSaidHeader(draft.header))
  const headings = useHeadings(draft)
  const { laidOut } = useLaidOut(draft, 'score')
  return (
    <ScoreLayoutShown layout={draft.layouts.score} notation={draft.notation} styles={draft.styles}>
      <SongPrint
        view="sheet"
        title={meta.title}
        credits={credits}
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
          laidOut,
          fingers: view.fingers,
          names: false,
          positions: false,
        }}
        onDone={onDone}
      />
    </ScoreLayoutShown>
  )
}
