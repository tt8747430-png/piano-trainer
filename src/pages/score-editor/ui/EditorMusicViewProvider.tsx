import { useMemo, useState, type ReactNode } from 'react'
import { selectScoreView, useSettings } from '@/entities/settings'
import { musicToSave } from '@/entities/piece'
import { arrangeDraft, useEditorState } from '@/features/edit-score'
import { shownView, viewNeeds } from '@/widgets/score-view'
import { useStill } from '../model/use-still'
import { EditorMusicViewContext, ShownMusicContext } from '../model/use-editor-music-view'

export function EditorMusicViewProvider({ children }: { children: ReactNode }) {
  const saved = useSettings((state) => selectScoreView(state).music)
  const draft = useStill(useEditorState((state) => state.draft))
  const savable = useMemo(() => musicToSave(draft) !== null, [draft])
  const [arranged, setArranged] = useState(draft)
  if (savable && arranged !== draft) setArranged(draft)
  const view = useMemo(() => {
    const performance = arrangeDraft(arranged)
    const needs = viewNeeds(performance)
    return { shown: shownView(saved, needs), needs, performance }
  }, [arranged, saved])
  return (
    <ShownMusicContext value={view.shown}>
      <EditorMusicViewContext value={view}>{children}</EditorMusicViewContext>
    </ShownMusicContext>
  )
}
