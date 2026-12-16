import { isLocalText, type LocalText } from '@/shared/i18n'
import type { Node } from '@tiptap/pm/model'
import { NodeSelection, TextSelection, type EditorState, type Transaction } from '@tiptap/pm/state'
import { isRecord } from '@/shared/lib'
import { DOC } from './lesson-doc'

export const fixedBlocks = (doc: Node): number => (doc.firstChild?.type.name === DOC.title ? 2 : 0)

export function blockStart(doc: Node, index: number): number {
  let pos = 0
  for (let i = 0; i < index && i < doc.childCount; i++) pos += doc.child(i).nodeSize
  return pos
}

export const selectedBlock = (state: EditorState): number => state.selection.$from.index(0)

function canMoveBlock(doc: Node, index: number, by: -1 | 1): boolean {
  const to = index + by
  const fixed = fixedBlocks(doc)
  return index >= fixed && to >= fixed && to < doc.childCount
}

export function moveBlock(
  state: EditorState,
  by: -1 | 1,
  index = selectedBlock(state),
): Transaction | null {
  const { doc, selection } = state
  if (!canMoveBlock(doc, index, by)) return null
  const node = doc.child(index)
  const other = doc.child(index + by)
  const start = blockStart(doc, index)
  const first = by < 0 ? blockStart(doc, index - 1) : start
  const end = first + node.nodeSize + other.nodeSize
  const tr = state.tr.replaceWith(first, end, by < 0 ? [node, other] : [other, node])
  const moved = by < 0 ? first : first + other.nodeSize
  const inside = selection.from >= start && selection.to <= start + node.nodeSize
  if (selection instanceof NodeSelection && selection.from === start)
    tr.setSelection(NodeSelection.create(tr.doc, moved))
  else if (inside)
    tr.setSelection(
      TextSelection.create(tr.doc, moved + selection.from - start, moved + selection.to - start),
    )
  return tr.scrollIntoView()
}

export function moveBlockTo(state: EditorState, from: number, to: number): Transaction | null {
  const { doc } = state
  const last = doc.childCount - 1
  const fixed = fixedBlocks(doc)
  const at = Math.min(Math.max(to, fixed), last)
  if (from < fixed || from > last || at === from) return null
  const node = doc.child(from)
  const start = blockStart(doc, from)
  const tr = state.tr.delete(start, start + node.nodeSize)
  const into = blockStart(tr.doc, at)
  tr.insert(into, node)
  tr.setSelection(NodeSelection.create(tr.doc, into))
  return tr.scrollIntoView()
}

export function duplicateBlock(state: EditorState, index: number): Transaction | null {
  if (index < fixedBlocks(state.doc) || index >= state.doc.childCount) return null
  const node = state.doc.child(index)
  return state.tr.insert(blockStart(state.doc, index) + node.nodeSize, node)
}

export function removeBlock(state: EditorState, index: number): Transaction | null {
  if (index < fixedBlocks(state.doc) || index >= state.doc.childCount) return null
  const start = blockStart(state.doc, index)
  return state.tr.delete(start, start + state.doc.child(index).nodeSize)
}

export const TURN_INTO = ['text', 'section', 'steps', 'note', 'takeaway'] as const
export type TurnInto = (typeof TURN_INTO)[number]

const TURN_OF: Record<string, TurnInto> = {
  paragraph: 'text',
  heading: 'section',
  orderedList: 'steps',
  note: 'note',
  takeaway: 'takeaway',
}

export const blockTurn = (node: Node): TurnInto | null => TURN_OF[node.type.name] ?? null

interface Line {
  readonly text: string
  readonly both: LocalText | null
}

function linesOf(node: Node): Line[] {
  const carried: unknown = node.attrs['block']
  const block = isRecord(carried) ? carried : undefined
  const lines: Line[] = []
  switch (node.type.name) {
    case 'orderedList':
      node.forEach((step) => {
        const text: unknown = step.attrs['text']
        lines.push({ text: step.textContent, both: isLocalText(text) ? text : null })
      })
      return lines
    case 'note':
      node.forEach((part) => {
        const own = part.type.name === 'noteRule' ? block?.['rule'] : block?.['text']
        if (part.textContent || node.childCount === 1)
          lines.push({ text: part.textContent, both: isLocalText(own) ? own : null })
      })
      return lines
    case 'paragraph': {
      const both = block?.['kind'] === 'text' && !block['lead'] ? block['text'] : null
      return [{ text: node.textContent, both: isLocalText(both) ? both : null }]
    }
    default: {
      const text: unknown = node.attrs['text']
      return [{ text: node.textContent, both: isLocalText(text) ? text : null }]
    }
  }
}

const words = (text: string) => (text === '' ? [] : [{ type: 'text', text }])

function turned(lines: readonly Line[], into: TurnInto): Record<string, unknown>[] {
  const [only, ...more] = lines
  const one: Line =
    only && more.length === 0
      ? only
      : { text: lines.map((each) => each.text).join(' '), both: null }
  switch (into) {
    case 'text':
      return lines.map((each) => ({
        type: 'paragraph',
        attrs: { block: each.both ? { kind: 'text', text: each.both } : null },
        content: words(each.text),
      }))
    case 'steps':
      return [
        {
          type: 'orderedList',
          content: lines.map((each) => ({
            type: 'listItem',
            attrs: { text: each.both },
            content: [{ type: 'paragraph', content: words(each.text) }],
          })),
        },
      ]
    case 'note':
      return [
        {
          type: 'note',
          attrs: { block: one.both ? { kind: 'note', text: one.both } : null },
          content: [{ type: 'noteText', content: words(one.text) }],
        },
      ]
    case 'section':
      return [{ type: 'heading', attrs: { level: 2, text: one.both }, content: words(one.text) }]
    case 'takeaway':
      return [{ type: 'takeaway', attrs: { text: one.both }, content: words(one.text) }]
  }
}

export function turnBlockInto(
  state: EditorState,
  index: number,
  into: TurnInto,
): Transaction | null {
  if (index < fixedBlocks(state.doc) || index >= state.doc.childCount) return null
  const node = state.doc.child(index)
  const was = blockTurn(node)
  if (!was || was === into) return null
  const nodes = turned(linesOf(node), into).map((each) => state.schema.nodeFromJSON(each))
  const start = blockStart(state.doc, index)
  const tr = state.tr.replaceWith(start, start + node.nodeSize, nodes)
  const end = start + nodes.reduce((size, each) => size + each.nodeSize, 0)
  tr.setSelection(TextSelection.near(tr.doc.resolve(end - 1), -1))
  return tr.scrollIntoView()
}
