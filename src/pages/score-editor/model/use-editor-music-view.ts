import { useMemo, useState } from 'react'
import { selectScoreView, useSettings, type MusicView } from '@/entities/settings'
import { musicToSave } from '@/features/score-editor'
import type { Performance } from '@/shared/lib/arrangement'
import { shownView, viewNeeds, type ViewNeeds } from '@/widgets/chord-views'
import { arrangeDraft } from './arrange-draft'
import { useEditorState } from './editor-context'

export interface EditorMusicView {
  readonly shown: MusicView
  readonly needs: ViewNeeds
  readonly performance: Performance
}

export function useEditorMusicView(): EditorMusicView {
  const saved = useSettings((state) => selectScoreView(state).music)
  const draft = useEditorState((state) => state.draft)
  const savable = useMemo(() => musicToSave(draft) !== null, [draft])
  const [arranged, setArranged] = useState(() => ({ draft, performance: arrangeDraft(draft) }))
  if (savable && arranged.draft !== draft) setArranged({ draft, performance: arrangeDraft(draft) })
  const { performance } = arranged
  const needs = useMemo(() => viewNeeds(performance), [performance])
  return { shown: shownView(saved, needs), needs, performance }
}
