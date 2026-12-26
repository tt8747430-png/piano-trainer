import { useSearch } from '@tanstack/react-router'
import { useMemo, type ReactNode } from 'react'
import { useSaidHeader, useStaffNames, type LayoutRef } from '@/entities/piece'
import { useSetSearch } from '@/shared/lib'
import { LaidSheets, SheetMusic, type SheetViewChoice } from '@/widgets/score-view'
import {
  arrangeDraft,
  type EditSearch,
  useEditorState,
  useScoreEditorContext,
} from '@/features/edit-score'

const NO_HEADINGS: readonly string[] = []
const PART_VIEW: SheetViewChoice = { layout: 'page', chordSymbols: true, lyrics: true, hidden: [] }
const still = () => {}

function Beside({ beside, children }: { beside: LayoutRef; children: ReactNode }) {
  const setSearch = useSetSearch<EditSearch>()
  const { meta } = useScoreEditorContext()
  const draft = useEditorState((state) => state.draft)
  const performance = useMemo(() => arrangeDraft(draft), [draft])
  const names = useStaffNames(draft.staves)
  const credits = useSaidHeader(draft.header)
  return (
    <LaidSheets
      layouts={{
        music: draft,
        main: 'score',
        beside,
        onBeside: (next) => setSearch({ beside: next }),
        galley: children,
      }}
      format={undefined}
      sheet={(format, laidOut) => (
        <div className="h-full min-h-0 overflow-y-auto overscroll-contain">
          <SheetMusic
            view={PART_VIEW}
            performance={performance}
            laidOut={laidOut}
            layout={format}
            title={meta.title}
            credits={credits}
            piano={!draft.leadSheet}
            staffNames={names}
            headings={NO_HEADINGS}
            current={0}
            cursor={false}
            loop={null}
            fingers={false}
            names={false}
            positions={false}
            muted={undefined}
            onJump={still}
            onLoopChange={still}
          />
        </div>
      )}
    />
  )
}

export function EditorBeside({ children }: { children: ReactNode }) {
  const { beside }: Partial<EditSearch> = useSearch({ strict: false })
  return beside ? <Beside beside={beside}>{children}</Beside> : children
}
