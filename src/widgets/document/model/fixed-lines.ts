import { Extension } from '@tiptap/core'
import type { Node, Slice } from '@tiptap/pm/model'
import {
  AllSelection,
  Plugin,
  Selection,
  TextSelection,
  type EditorState,
  type Transaction,
} from '@tiptap/pm/state'
import { fixedBlocks } from './doc-blocks'
import { DOC } from './lesson-doc'

const isBlankLine = (node: Node): boolean =>
  node.type.name === DOC.paragraph && node.content.size === 0 && !node.attrs['block']

const joinsALine = (node: Node): boolean => node.isTextblock || node.type.name === DOC.note

function toLineAbove({ doc, selection, tr }: EditorState): Transaction | null {
  const { $from, empty } = selection
  const index = $from.index(0)
  const here = doc.maybeChild(index)
  if (!empty || !here || index === 0 || index > fixedBlocks(doc)) return null
  if ($from.pos !== $from.start(1) + $from.depth - 1) return null
  if (!joinsALine(here) || isBlankLine(here)) return null
  return tr.setSelection(Selection.near(doc.resolve($from.before(1)), -1)).scrollIntoView()
}

function staysInLine({ doc, selection }: EditorState): boolean {
  const { $from, empty } = selection
  const index = $from.index(0)
  const next = doc.maybeChild(index + 1)
  return (
    empty &&
    index < fixedBlocks(doc) &&
    $from.parentOffset === $from.parent.content.size &&
    !!next &&
    !next.isAtom &&
    !isBlankLine(next)
  )
}

function typedOverAll({ doc, selection, tr }: EditorState, text: string): Transaction | null {
  if (!(selection instanceof AllSelection) || fixedBlocks(doc) === 0) return null
  tr.insertText(text, 1, doc.content.size)
  return tr.setSelection(TextSelection.create(tr.doc, 1 + text.length)).scrollIntoView()
}

function pastedInLine({ selection, tr }: EditorState, { content }: Slice): Transaction | null {
  const { $from, $to } = selection
  const name = $from.parent.type.name
  if (name !== DOC.title && name !== DOC.summary) return null
  const lines = content.content
  if (!$from.sameParent($to) || lines.length < 2) return null
  if (lines.some((node) => node.type.name !== DOC.paragraph)) return null
  const words = content.textBetween(0, content.size, ' ').replace(/\s+/gu, ' ').trimEnd()
  return words ? tr.insertText(words).scrollIntoView() : null
}

export const FixedLines = Extension.create({
  name: 'fixedLines',
  priority: 200,
  addKeyboardShortcuts() {
    const { editor } = this
    return {
      Backspace: () => {
        const tr = toLineAbove(editor.state)
        if (tr) editor.view.dispatch(tr)
        return tr !== null
      },
      Delete: () => staysInLine(editor.state),
    }
  },
  addProseMirrorPlugins: () => [
    new Plugin({
      props: {
        handleTextInput: (view, _from, _to, text) => {
          const tr = typedOverAll(view.state, text)
          if (tr) view.dispatch(tr)
          return tr !== null
        },
        handlePaste: (view, _event, slice) => {
          const tr = pastedInLine(view.state, slice)
          if (tr) view.dispatch(tr)
          return tr !== null
        },
      },
    }),
  ],
})
