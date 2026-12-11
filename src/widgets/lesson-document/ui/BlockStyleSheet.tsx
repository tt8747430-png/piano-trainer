import type { Editor } from '@tiptap/core'
import { useEditorState } from '@tiptap/react'
import { useTranslation } from 'react-i18next'
import { DEFAULT_STYLE, sanitiseStyle, type BlockStyle } from '@/shared/lib/style'
import { Sheet, SheetContent } from '@/shared/ui'
import { Button } from '@/shared/ui/primitives/button'
import { StyledBlock } from '@/widgets/lesson-view'
import { StyleEditor } from '@/widgets/style-editor'
import { blockStart } from '../model/doc-blocks'
import { nodeName } from './block-names'

function setBlockStyle(editor: Editor, index: number, style: BlockStyle | null): void {
  const { state } = editor
  if (index >= state.doc.childCount) return
  editor.view.dispatch(state.tr.setNodeAttribute(blockStart(state.doc, index), 'style', style))
}

export function BlockStyleSheet({
  editor,
  index,
  onClose,
}: {
  editor: Editor
  index: number | null
  onClose: () => void
}) {
  const { t } = useTranslation(['learn', 'common'])
  const node = useEditorState({
    editor,
    selector: ({ editor: each }) =>
      index === null ? null : (each.state.doc.maybeChild(index) ?? null),
  })
  const saved: unknown = node?.attrs['style']
  const style = saved ? sanitiseStyle(saved) : DEFAULT_STYLE
  const name = node ? nodeName(node, t) : ''
  const words = node?.textContent.trim() || name
  return (
    <Sheet
      at={{ width: 'w-105' }}
      open={index !== null && node !== null}
      onOpenChange={(open) => (open ? undefined : onClose())}
    >
      <SheetContent
        title={t('learn:edit.doc.styleOf', { name })}
        footer={
          <Button
            variant="outline"
            disabled={!saved}
            onClick={() => (index === null ? undefined : setBlockStyle(editor, index, null))}
          >
            {t('common:style.reset')}
          </Button>
        }
      >
        <StyleEditor
          value={style}
          layouts={false}
          inSheet
          onChange={(next) => (index === null ? undefined : setBlockStyle(editor, index, next))}
          preview={
            <StyledBlock style={style}>
              <p className="line-clamp-3 text-lg">{words}</p>
            </StyledBlock>
          }
        />
      </SheetContent>
    </Sheet>
  )
}
