import { useMemo } from 'react'
import { selectScoreView, useSettings, type MusicView } from '@/entities/settings'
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
  const performance = useMemo(() => arrangeDraft(draft), [draft])
  const needs = useMemo(() => viewNeeds(performance), [performance])
  return { shown: shownView(saved, needs), needs, performance }
}
