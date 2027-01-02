import type { LocalText } from '@piano/ui/lib'
import { isLocalText } from '@/shared/i18n'
import type { Node } from '@tiptap/pm/model'
import { NodeSelection, TextSelection, type EditorState, type Transaction } from '@tiptap/pm/state'
import { carriedBlockOf } from './carried'
import { DOC, type DocNode } from './lesson-doc'
import { keepingWords } from './carried-words'
import { isBlank, joinedText, markedOf, plainOf, wordsOfText } from './line-words'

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
  return keepingWords(tr.scrollIntoView())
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
  return keepingWords(tr.scrollIntoView())
}

export function duplicateBlock(state: EditorState, index: number): Transaction | null {
  if (index < fixedBlocks(state.doc) || index >= state.doc.childCount) return null
  const node = state.doc.child(index)
  return keepingWords(state.tr.insert(blockStart(state.doc, index) + node.nodeSize, node))
}

export function removeBlock(state: EditorState, index: number): Transaction | null {
  if (index < fixedBlocks(state.doc) || index >= state.doc.childCount) return null
  const start = blockStart(state.doc, index)
  return state.tr.delete(start, start + state.doc.child(index).nodeSize)
}

export const TURN_INTO = [
  'text',
  'section',
  'subheading',
  'steps',
  'bullets',
  'note',
  'takeaway',
] as const
export type TurnInto = (typeof TURN_INTO)[number]

const TURN_OF: Record<string, TurnInto> = {
  [DOC.paragraph]: 'text',
  [DOC.heading]: 'section',
  [DOC.steps]: 'steps',
  [DOC.bullets]: 'bullets',
  [DOC.note]: 'note',
  [DOC.takeaway]: 'takeaway',
}

export const blockTurn = (node: Node): TurnInto | null =>
  node.type.name === DOC.heading && node.attrs['level'] === 3
    ? 'subheading'
    : (TURN_OF[node.type.name] ?? null)

interface Line {
  readonly text: string
  readonly runs: readonly DocNode[]
  readonly marked: LocalText | null
}

const wordsIn = (value: unknown): LocalText | null => (isLocalText(value) ? value : null)

const plainIn = (value: unknown): LocalText | null => (isLocalText(value) ? markedOf(value) : null)

const lineOf = (node: Node, marked: LocalText | null): Line => {
  const runs: DocNode[] = []
  node.descendants((each) => {
    if (each.isText) runs.push(each.toJSON())
  })
  return { text: node.textContent, runs, marked }
}

function linesOf(node: Node): Line[] {
  const block = carriedBlockOf(node.attrs['block'])
  const lines: Line[] = []
  switch (node.type.name) {
    case DOC.steps:
    case DOC.bullets:
      node.forEach((item) => lines.push(lineOf(item, wordsIn(item.attrs['text']))))
      return lines
    case DOC.note: {
      const note = block?.kind === 'note' ? block : undefined
      node.forEach((part) => {
        const own = part.type.name === DOC.noteRule ? plainIn(note?.rule) : wordsIn(note?.text)
        lines.push(lineOf(part, own))
      })
      const said = lines.filter(({ text, marked }) => text || (marked && !isBlank(marked)))
      return said.length > 0 ? said : lines.slice(-1)
    }
    case DOC.paragraph:
      return [lineOf(node, block?.kind === 'text' ? wordsOfText(block) : null)]
    case DOC.takeaway:
      return [lineOf(node, wordsIn(node.attrs['text']))]
    default:
      return [lineOf(node, plainIn(node.attrs['text']))]
  }
}

const words = (text: string) => (text === '' ? [] : [{ type: 'text', text }])

const together = (lines: readonly Line[]): Line => {
  const [only, ...more] = lines
  if (only && more.length === 0) return only
  return {
    text: lines.map((each) => each.text).join(' '),
    runs: lines.flatMap((each, at) => (at === 0 ? each.runs : [...words(' '), ...each.runs])),
    marked: lines.some((each) => each.marked)
      ? joinedText(lines.flatMap((each) => each.marked ?? []))
      : null,
  }
}

const listed = (type: string, lines: readonly Line[]) => ({
  type,
  content: lines.map((each) => ({
    type: DOC.step,
    attrs: { text: each.marked },
    content: [{ type: DOC.paragraph, content: each.runs }],
  })),
})

function turned(lines: readonly Line[], into: TurnInto): DocNode[] {
  const one = together(lines)
  switch (into) {
    case 'text':
      return lines.map((each) => ({
        type: DOC.paragraph,
        attrs: { block: each.marked ? { kind: 'text', text: each.marked } : null },
        content: each.runs,
      }))
    case 'steps':
      return [listed(DOC.steps, lines)]
    case 'bullets':
      return [listed(DOC.bullets, lines)]
    case 'note':
      return [
        {
          type: DOC.note,
          attrs: { block: one.marked ? { kind: 'note', text: one.marked } : null },
          content: [{ type: DOC.noteText, content: one.runs }],
        },
      ]
    case 'section':
      return [
        {
          type: DOC.heading,
          attrs: { level: 2, text: one.marked && plainOf(one.marked) },
          content: words(one.text),
        },
      ]
    case 'subheading':
      return [
        {
          type: DOC.heading,
          attrs: { level: 3, text: one.marked && plainOf(one.marked) },
          content: words(one.text),
        },
      ]
    case 'takeaway':
      return [{ type: DOC.takeaway, attrs: { text: one.marked }, content: one.runs }]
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
  const nodes = turned(linesOf(node), into).map(({ attrs, ...each }) =>
    state.schema.nodeFromJSON({ ...each, attrs: { ...attrs, style: node.attrs['style'] } }),
  )
  const start = blockStart(state.doc, index)
  const tr = state.tr.replaceWith(start, start + node.nodeSize, nodes)
  const end = start + nodes.reduce((size, each) => size + each.nodeSize, 0)
  tr.setSelection(TextSelection.near(tr.doc.resolve(end - 1), -1))
  return keepingWords(tr.scrollIntoView())
}
