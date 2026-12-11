import { selectScoreView, useSettings, type MusicView } from '@/entities/settings'
import { beatGroupFrom } from '@/features/playback'
import type { Performance } from '@/shared/lib/arrangement'
import { ChordView } from '@/widgets/chord-views'
import { useHeadings } from '@/widgets/score-sheet'
import { useEditorState, useScoreEditorContext } from '../model/editor-context'
import { useHeardPlayhead } from '../model/use-heard-playhead'

export function EditorChordView({
  view,
  performance,
}: {
  view: Exclude<MusicView, 'sheet'>
  performance: Performance
}) {
  const { actions, heard, meta, store } = useScoreEditorContext()
  const scoreView = useSettings(selectScoreView)
  const draft = useEditorState((state) => state.draft)
  const caret = useEditorState((state) => state.caret)
  const headings = useHeadings(draft)
  const playhead = useHeardPlayhead(heard)
  const beatGroup = beatGroupFrom(performance, playhead?.tick ?? caret) ?? 0
  const place = (group: number) => {
    const tick = performance.beatGroups[group]?.tick
    if (tick !== undefined) actions.dispatch({ type: 'place', tick, layer: store.getState().layer })
  }
  return (
    <ChordView
      view={view}
      title={meta.title}
      credits={draft.header}
      performance={performance}
      headings={headings}
      beatGroup={beatGroup}
      clock={playhead?.clock ?? null}
      playing={meta.playing}
      onJump={place}
      loop={null}
      onLoopChange={(range) => {
        const group = beatGroupFrom(performance, performance.bars[range.first]?.startTick ?? 0)
        if (group !== null) place(group)
      }}
      words={scoreView.lyrics}
      diagramsStrip={scoreView.diagramsStrip}
      lyricsStrip={scoreView.lyricsStrip}
      pinned={scoreView.pinned}
      textSize={scoreView.textSize}
    />
  )
}
