import type { ReactNode } from 'react'
import type { EditorDraft } from '../model/editor-draft'
import { EditorSongContext, useSongActs } from '../model/use-editor-song'

export function EditorSongProvider({
  draft,
  onPrint,
  children,
}: {
  draft: EditorDraft | undefined
  onPrint: () => void
  children: ReactNode
}) {
  const song = useSongActs({ draft, onPrint })
  return <EditorSongContext value={song}>{children}</EditorSongContext>
}
