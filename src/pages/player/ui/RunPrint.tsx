import type { Performance } from '@piano/music/arrangement'
import type { PracticePlayer } from '@/widgets/player'
import { SongPrint } from '@/widgets/score-view'
import { RUN_SHEET } from '../model/run-sheet'

export function RunPrint({
  title,
  performance,
  player: { tempo, fingers, names, positions },
  chordSymbols,
  onDone,
}: {
  title: string
  performance: Performance
  player: Pick<PracticePlayer, 'tempo' | 'fingers' | 'names' | 'positions'>
  chordSymbols: boolean
  onDone: () => void
}) {
  return (
    <SongPrint
      view="sheet"
      title={title}
      performance={performance}
      headings={[]}
      tempo={tempo}
      sheet={{
        view: { ...RUN_SHEET, chordSymbols, fingers, names, positions },
        piano: true,
        staffNames: [],
        layout: undefined,
        laidOut: undefined,
      }}
      diagrams={chordSymbols}
      onDone={onDone}
    />
  )
}
