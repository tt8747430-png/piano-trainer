import { createContext, use } from 'react'
import type { MusicView } from '@/entities/settings'
import type { ViewNeeds } from '@/widgets/score-view'
import type { Performance } from '@piano/music/arrangement'

interface EditorMusicView {
  readonly shown: MusicView
  readonly needs: ViewNeeds
  readonly performance: Performance
}

export const EditorMusicViewContext = createContext<EditorMusicView | null>(null)
export const ShownMusicContext = createContext<MusicView>('sheet')

export function useEditorMusicView(): EditorMusicView {
  const view = use(EditorMusicViewContext)
  if (!view) throw new Error('useEditorMusicView was called outside <EditorMusicViewProvider>')
  return view
}

export const useShownMusic = (): MusicView => use(ShownMusicContext)
