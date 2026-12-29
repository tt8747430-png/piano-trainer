import { keepFocus } from '@piano/ui/lib'
import { Button } from '@piano/ui'
import type { Editor } from '@tiptap/core'
import { useEditorState } from '@tiptap/react'
import { Bold, Italic, Redo2, Undo2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { selectedBlock } from '../model/doc-blocks'
import { DOC } from '../model/lesson-doc'
import { LinkTool } from './LinkTool'

const MARKED_BLOCKS: ReadonlySet<string> = new Set([
  DOC.paragraph,
  DOC.steps,
  DOC.bullets,
  DOC.note,
  DOC.takeaway,
])

function useMarks(editor: Editor) {
  const marks = useEditorState({
    editor,
    selector: ({ editor: each }) => ({
      bold: each.isActive('bold'),
      italic: each.isActive('italic'),
      canMark: MARKED_BLOCKS.has(
        each.state.doc.maybeChild(selectedBlock(each.state))?.type.name ?? '',
      ),
    }),
  })
  const chain = () => editor.chain().focus()
  return {
    ...marks,
    toggleBold: () => chain().toggleBold().run(),
    toggleItalic: () => chain().toggleItalic().run(),
  }
}

export function MarkTools({ editor }: { editor: Editor }) {
  const { t } = useTranslation('learn')
  const { bold, italic, canMark, toggleBold, toggleItalic } = useMarks(editor)
  const reason = canMark ? undefined : t('edit.doc.markWhere')
  return (
    <>
      <Button
        tone="ghost"
        icon={Bold}
        label={t('edit.doc.bold')}
        pressed={bold}
        {...(reason ? { reason } : {})}
        onClick={() => toggleBold()}
        onMouseDown={keepFocus}
      />
      <Button
        tone="ghost"
        icon={Italic}
        label={t('edit.doc.italic')}
        pressed={italic}
        {...(reason ? { reason } : {})}
        onClick={() => toggleItalic()}
        onMouseDown={keepFocus}
      />
      <LinkTool editor={editor} reason={reason} />
    </>
  )
}

export function HistoryTools({ editor }: { editor: Editor }) {
  const { t } = useTranslation('learn')
  const { canUndo, canRedo } = useEditorState({
    editor,
    selector: ({ editor: each }) => ({ canUndo: each.can().undo(), canRedo: each.can().redo() }),
  })
  const chain = () => editor.chain().focus()
  return (
    <>
      <Button
        tone="ghost"
        icon={Undo2}
        label={t('edit.doc.undo')}
        disabled={!canUndo}
        onClick={() => chain().undo().run()}
        onMouseDown={keepFocus}
      />
      <Button
        tone="ghost"
        icon={Redo2}
        label={t('edit.doc.redo')}
        disabled={!canRedo}
        onClick={() => chain().redo().run()}
        onMouseDown={keepFocus}
      />
    </>
  )
}
