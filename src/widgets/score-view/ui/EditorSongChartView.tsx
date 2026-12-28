import { useSaidHeader } from '@/entities/piece'
import { selectScoreView, useSettings, type MusicView } from '@/entities/settings'
import { beatGroupFrom } from '@/features/playback'
import type { Performance } from '@piano/music/arrangement'
import { SongChartView } from './SongChartView'
import { useHeadings } from './use-headings'
import { useEditorState, useScoreEditorContext } from '@/features/edit-score'
import { useHeardPlayhead } from '../model/use-heard-playhead'

export function EditorSongChartView({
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
  const credits = useSaidHeader(draft.header)
  const playhead = useHeardPlayhead(heard)
  const beatGroup = beatGroupFrom(performance, playhead?.tick ?? caret) ?? 0
  const place = (group: number) => {
    const tick = performance.beatGroups[group]?.tick
    if (tick !== undefined) actions.dispatch({ type: 'place', tick, layer: store.getState().layer })
  }
  return (
    <SongChartView
      view={view}
      title={meta.title}
      credits={credits}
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
