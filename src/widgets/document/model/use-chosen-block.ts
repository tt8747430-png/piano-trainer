import type { Editor } from '@tiptap/core'
import { useEditorState } from '@tiptap/react'
import { fixedBlocks, selectedBlock } from './doc-blocks'

export function useChosenBlock(editor: Editor) {
  return useEditorState({
    editor,
    selector: ({ editor: each }) => {
      const { doc } = each.state
      const index = selectedBlock(each.state)
      return { index, node: index < fixedBlocks(doc) ? null : doc.maybeChild(index) }
    },
  })
}
