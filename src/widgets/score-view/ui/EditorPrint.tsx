import { useMemo } from 'react'
import {
  ownChoice,
  sheetHeader,
  useSaidHeader,
  useStaffNames,
  writeDraft,
  type ChartPiece,
  type LayoutRef,
} from '@/entities/piece'
import { useHeadings } from './use-headings'
import { useLaidOut } from './use-laid-out'
import { usePlayedMovements } from './use-played-movements'
import { SongPrint } from './SongPrint'
import { arrangeDraft, useEditorState, useScoreEditorContext } from '@/features/edit-score'
import { ScoreLayoutShown } from './ScoreLayoutShown'

const asWritten = (piece: ChartPiece) => ({ ...ownChoice(piece), tune: true })

export function EditorPrint({ layout, onDone }: { layout: LayoutRef; onDone: () => void }) {
  const { meta, view } = useScoreEditorContext()
  const draft = useEditorState((state) => state.draft)
  const performance = useMemo(() => arrangeDraft(draft), [draft])
  const piece = useMemo(
    (): ChartPiece => ({ id: meta.id, kind: 'song', title: meta.title, ...writeDraft(draft) }),
    [meta.id, meta.title, draft],
  )
  const movements = usePlayedMovements(piece, performance, layout, asWritten)
  const staffNames = useStaffNames(draft.staves)
  const credits = sheetHeader(draft, useSaidHeader(draft.header))
  const headings = useHeadings(draft)
  const { format, laidOut } = useLaidOut(draft, layout)
  return (
    <ScoreLayoutShown layout={format} notation={draft.notation} styles={draft.styles}>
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
            fingers: view.fingers,
          },
          piano: !draft.leadSheet,
          staffNames,
          layout: format,
          laidOut,
          movements: { layout, list: movements },
        }}
        onDone={onDone}
      />
    </ScoreLayoutShown>
  )
}
