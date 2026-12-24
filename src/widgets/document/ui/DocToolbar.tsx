import type { Editor } from '@tiptap/core'
import { useEditorState } from '@tiptap/react'
import { Bold, Italic, Redo2, Undo2 } from 'lucide-react'
import type { ReactNode, RefObject } from 'react'
import { useTranslation } from 'react-i18next'
import type { Locale } from '@/shared/i18n'
import { cn } from '@/shared/lib'
import { Button } from '@/shared/ui/primitives/button'
import { selectedBlock } from '../model/doc-blocks'
import { DOC } from '../model/lesson-doc'
import { BlockTools } from './BlockTools'
import { InsertSheet } from './InsertSheet'
import { LinkTool } from './LinkTool'
import { Toolbar } from '@/shared/ui'

function ToolButton({
  label,
  pressed,
  disabled,
  onClick,
  children,
}: {
  label: string
  pressed?: boolean
  disabled?: boolean
  onClick: () => void
  children: ReactNode
}) {
  return (
    <Button
      variant="tool"
      size="icon"
      className="shrink-0"
      aria-label={label}
      title={label}
      aria-pressed={pressed}
      disabled={disabled}
      onMouseDown={(event) => event.preventDefault()}
      onClick={onClick}
    >
      {children}
    </Button>
  )
}

const MARKED_BLOCKS: ReadonlySet<string> = new Set([
  DOC.paragraph,
  DOC.steps,
  DOC.bullets,
  DOC.note,
  DOC.takeaway,
])

export function DocToolbar({
  editor,
  locale,
  frame,
  className,
}: {
  editor: Editor
  locale: Locale
  frame: RefObject<HTMLDivElement | null>
  className?: string
}) {
  const { t } = useTranslation('learn')
  const state = useEditorState({
    editor,
    selector: ({ editor: each }) => {
      const block = each.state.doc.maybeChild(selectedBlock(each.state))?.type.name
      return {
        canUndo: each.can().undo(),
        canRedo: each.can().redo(),
        bold: each.isActive('bold'),
        italic: each.isActive('italic'),
        canMark: MARKED_BLOCKS.has(block ?? ''),
      }
    },
  })
  const chain = () => editor.chain().focus()
  return (
    <Toolbar
      label={t('edit.doc.toolbar')}
      className={cn('flex items-center gap-0.5 overflow-x-auto overscroll-x-contain', className)}
    >
      <ToolButton
        label={t('edit.doc.bold')}
        pressed={state.bold}
        disabled={!state.canMark}
        onClick={() => chain().toggleBold().run()}
      >
        <Bold aria-hidden />
      </ToolButton>
      <ToolButton
        label={t('edit.doc.italic')}
        pressed={state.italic}
        disabled={!state.canMark}
        onClick={() => chain().toggleItalic().run()}
      >
        <Italic aria-hidden />
      </ToolButton>
      <LinkTool editor={editor} disabled={!state.canMark} />
      <ToolButton
        label={t('edit.doc.undo')}
        disabled={!state.canUndo}
        onClick={() => chain().undo().run()}
      >
        <Undo2 aria-hidden />
      </ToolButton>
      <ToolButton
        label={t('edit.doc.redo')}
        disabled={!state.canRedo}
        onClick={() => chain().redo().run()}
      >
        <Redo2 aria-hidden />
      </ToolButton>
      <span aria-hidden className="mx-1 h-6 w-px shrink-0 bg-hairline" />
      <BlockTools editor={editor} frame={frame} />
      <span aria-hidden className="mx-1 h-6 w-px shrink-0 bg-hairline" />
      <InsertSheet editor={editor} locale={locale} />
    </Toolbar>
  )
}
