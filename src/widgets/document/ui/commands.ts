import type { Editor } from '@tiptap/core'
import { closeHistory } from '@tiptap/pm/history'
import { NodeSelection, TextSelection } from '@tiptap/pm/state'
import { blankBlock, type InsertableBlock, type LessonBlock } from '@/entities/lesson'
import { catalogPatterns } from '@/entities/pattern'
import { piecesPlaying } from '@/entities/piece'
import type { Locale, LocalText } from '@/shared/i18n'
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
