import { Extension } from '@tiptap/core'
import { Fragment, type Node, type Slice } from '@tiptap/pm/model'
import {
  AllSelection,
  Plugin,
  Selection,
  TextSelection,
  type EditorState,
  type Transaction,
} from '@tiptap/pm/state'
import { keepingWords } from './carried-words'
import { blockStart, fixedBlocks } from './doc-blocks'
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

function toNextLine({ doc, schema, selection, tr }: EditorState): Transaction | null {
  const { $from, $to } = selection
  const paragraph = schema.nodes[DOC.paragraph]
  if (!$from.sameParent($to) || !paragraph) return null
  switch ($from.parent.type.name) {
    case DOC.title:
    case DOC.noteRule:
      return tr.setSelection(Selection.near(doc.resolve($to.after()))).scrollIntoView()
    case DOC.summary:
    case DOC.noteText: {
      const below = $from.after(1)
      const rest = $to.parent.content.cut($to.parentOffset)
      const next = doc.nodeAt(below)
      if (rest.size === 0 && $from.depth === 1 && next && isBlankLine(next))
        return tr.setSelection(Selection.near(doc.resolve(below))).scrollIntoView()
      tr.delete($from.pos, $from.end())
      const at = tr.mapping.map(below)
      tr.insert(at, paragraph.create(null, rest))
      return tr.setSelection(TextSelection.create(tr.doc, at + 1)).scrollIntoView()
    }
    default:
      return null
  }
}

function pastedBelowLine({ doc, selection, tr }: EditorState, lines: Fragment): Transaction | null {
  const named = (name: string) =>
    lines.content.find((node) => node.type.name === name)?.textContent ?? ''
  const blocks = Fragment.from(lines.content.filter(({ type }) => type.isInGroup('block')))
  const fixed = fixedBlocks(doc)
  const [title, summary] = [named(DOC.title), named(DOC.summary)]
  if (!doc.canReplace(fixed, fixed, blocks)) return null
  const at = blockStart(doc, fixed)
  tr.insert(at, blocks)
  if (summary && doc.child(1).content.size === 0) tr.insertText(summary, at - 1)
  if (title) tr.insertText(title, selection.from, selection.to)
  return tr.docChanged ? keepingWords(tr.scrollIntoView()) : null
}

function pastedInLine(state: EditorState, { content }: Slice): Transaction | null {
  const { $from, $to } = state.selection
  const name = $from.parent.type.name
  if (name !== DOC.title && name !== DOC.summary) return null
  const lines = content.content
  const isText = lines.every((node) => node.isInline || node.isTextblock)
  if (!$from.sameParent($to) || (isText && lines.length < 2)) return null
  if (lines.some((node) => node.type.name !== DOC.paragraph)) return pastedBelowLine(state, content)
  const words = content.textBetween(0, content.size, ' ').replace(/\s+/gu, ' ').trimEnd()
  return words ? state.tr.insertText(words).scrollIntoView() : null
}

function rowsAsLines(html: string): string {
  if (!/<table/iu.test(html)) return html
  const { body } = new DOMParser().parseFromString(html, 'text/html')
  for (const table of body.querySelectorAll('table')) {
    if (table.querySelector('p, li, div, h1, h2, h3, table')) continue
    const lines = [...table.rows].map((row) => {
      const line = document.createElement('p')
      for (const [at, cell] of [...row.cells].entries())
        line.append(...(at > 0 ? [' · '] : []), ...cell.childNodes)
      return line
    })
    table.replaceWith(...lines)
  }
  return body.innerHTML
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
      Enter: () => {
        const tr = toNextLine(editor.state)
        if (tr) editor.view.dispatch(tr)
        return tr !== null
      },
    }
  },
  addProseMirrorPlugins: () => [
    new Plugin({
      props: {
        transformPastedHTML: rowsAsLines,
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
