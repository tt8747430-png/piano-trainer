import { elementIn, type Locale, type LocalText } from '@piano/ui/lib'
import type { Editor } from '@tiptap/core'
import { closeHistory } from '@tiptap/pm/history'
import { Fragment, type Slice } from '@tiptap/pm/model'
import { NodeSelection, Selection, TextSelection, type EditorState } from '@tiptap/pm/state'
import type { EditorView } from '@tiptap/pm/view'
import { blankBlock, type InsertableBlock, type LessonBlock } from '@/entities/lesson'
import { catalogPatterns } from '@/entities/pattern'
import { piecesPlaying } from '@/entities/piece'
import {
  blockStart,
  duplicateBlock,
  fixedBlocks,
  moveBlock,
  removeBlock,
  selectedBlock,
  turnBlockInto,
  type TurnInto,
} from '../model/doc-blocks'
import { keepingWords } from '../model/carried-words'
import { blockNode, DOC, type DocNode } from '../model/lesson-doc'

export type Insertable = InsertableBlock | 'pattern'

export const INSERTABLES: readonly Insertable[] = [
  'text',
  'subheading',
  'steps',
  'bullets',
  'table',
  'note',
  'rule',
  'chords',
  'grid',
  'scale',
  'interval',
  'notes',
  'voicings',
  'pattern',
  'progression',
  'variants',
  'question',
  'link',
  'image',
]

export const ABOUT_INSERTABLES: readonly Insertable[] = INSERTABLES.filter(
  (kind) => kind !== 'question',
)

export function firstPattern(): LessonBlock | null {
  for (const { id } of catalogPatterns.items()) {
    const piece = piecesPlaying(id)[0]
    if (piece) return { kind: 'pattern', pattern: id, piece: piece.id }
  }
  return null
}

export type VersionName = (n: number) => LocalText

const nodeOf = (kind: Insertable, locale: Locale, versionName: VersionName): DocNode | null => {
  const block = kind === 'pattern' ? firstPattern() : blankBlock(kind, versionName)
  return block ? blockNode(block, locale) : null
}

export function insertBlock(
  editor: Editor,
  kind: Insertable,
  locale: Locale,
  versionName: VersionName,
): void {
  const made = nodeOf(kind, locale, versionName)
  if (!made) return
  const { state } = editor
  const fixed = fixedBlocks(state.doc)
  const index = Math.max(selectedBlock(state), fixed - 1)
  const here = state.doc.maybeChild(index)
  const empty =
    index >= fixed &&
    here?.type.name === DOC.paragraph &&
    here.content.size === 0 &&
    !here.attrs['block']
  const at = blockStart(state.doc, empty ? index : index + 1)
  const node = state.schema.nodeFromJSON(made)
  const tr = empty ? state.tr.replaceWith(at, at + here.nodeSize, node) : state.tr.insert(at, node)
  tr.setSelection(
    node.isAtom ? NodeSelection.create(tr.doc, at) : TextSelection.near(tr.doc.resolve(at + 1)),
  )
  editor.view.dispatch(tr.scrollIntoView())
  editor.view.focus()
  if (node.isAtom)
    requestAnimationFrame(() => {
      if (editor.isDestroyed) return
      const drawn = editor.view.nodeDOM(at)
      if (drawn instanceof HTMLElement) elementIn(drawn, 'textarea', HTMLTextAreaElement)?.focus()
    })
}

const belowChosenBlock = ({ doc, selection }: EditorState): number =>
  blockStart(doc, Math.max(selection.$from.index(0) + 1, fixedBlocks(doc)))

export function pasteBelowChosenBlock(view: EditorView, { content }: Slice): boolean {
  const { doc, selection, schema, tr } = view.state
  const paragraph = schema.nodes[DOC.paragraph]
  if (!(selection instanceof NodeSelection) || !selection.node.isBlock || !paragraph) return false
  const at = belowChosenBlock(view.state)
  const blocks = content.firstChild?.isInline
    ? Fragment.from(paragraph.create(null, content))
    : content
  const index = doc.resolve(at).index(0)
  if (content.size === 0 || !doc.canReplace(index, index, blocks)) return false
  tr.insert(at, blocks)
  tr.setSelection(Selection.near(tr.doc.resolve(at + blocks.size), -1))
  view.dispatch(keepingWords(tr.scrollIntoView()))
  return true
}

export function writeBelowChosenBlock(view: EditorView, text: string): boolean {
  const { selection, schema } = view.state
  const paragraph = schema.nodes[DOC.paragraph]
  if (!(selection instanceof NodeSelection) || !selection.node.isBlock || !paragraph) return false
  const at = belowChosenBlock(view.state)
  const tr = view.state.tr.insert(at, paragraph.create(null, schema.text(text)))
  tr.setSelection(TextSelection.create(tr.doc, at + 1 + text.length))
  view.dispatch(tr.scrollIntoView())
  return true
}

export function turnInto(editor: Editor, index: number, into: TurnInto): void {
  const tr = turnBlockInto(editor.state, index, into)
  if (!tr) return
  editor.view.dispatch(closeHistory(tr))
  editor.view.focus()
}

type BlockAct = 'up' | 'down' | 'duplicate' | 'remove'

export function actOnBlock(editor: Editor, index: number, act: BlockAct): boolean {
  const { state } = editor
  const tr =
    act === 'up' || act === 'down'
      ? moveBlock(state, act === 'up' ? -1 : 1, index)
      : act === 'duplicate'
        ? duplicateBlock(state, index)
        : removeBlock(state, index)
  if (!tr) return false
  editor.view.dispatch(closeHistory(tr))
  return true
}
