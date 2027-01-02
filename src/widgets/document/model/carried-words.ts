import type { LocalText } from '@piano/ui/lib'
import { Extension } from '@tiptap/core'
import { isHistoryTransaction } from '@tiptap/pm/history'
import { Slice, type Fragment, type Node } from '@tiptap/pm/model'
import { Plugin, PluginKey, Selection, type Transaction } from '@tiptap/pm/state'
import { AddMarkStep, AttrStep, RemoveMarkStep, ReplaceStep, type Step } from '@tiptap/pm/transform'
import type { EditorView } from '@tiptap/pm/view'
import { bothLanguages, isLocalText } from '@/shared/i18n'
import { carriedBlockOf } from './carried'
import { DOC } from './lesson-doc'
import { joinedText, markedOf, plainOf, wordsOfText } from './line-words'

interface WordLine {
  readonly node: Node
  readonly at: number
  readonly carrier: Node
  readonly carrierAt: number
}

const KEY = new PluginKey('carriedWords')

export const keepingWords = (tr: Transaction): Transaction => tr.setMeta(KEY, true)

function linesIn(doc: Node): WordLine[] {
  const lines: WordLine[] = []
  doc.forEach((block, at) => {
    const own = (carrier: Node, carrierAt: number) =>
      carrier.forEach((node, offset) =>
        lines.push({ node, at: carrierAt + 1 + offset, carrier, carrierAt }),
      )
    switch (block.type.name) {
      case DOC.paragraph:
      case DOC.heading:
      case DOC.takeaway:
        lines.push({ node: block, at, carrier: block, carrierAt: at })
        return
      case DOC.note:
        return own(block, at)
      case DOC.steps:
      case DOC.bullets:
        block.forEach((item, offset) => own(item, at + 1 + offset))
    }
  })
  return lines
}

const attributeOf = ({ carrier }: WordLine) =>
  carrier.type.name === DOC.paragraph || carrier.type.name === DOC.note ? 'block' : 'text'

const carriedBy = (line: WordLine): unknown => line.carrier.attrs[attributeOf(line)]

function wordsOf(line: WordLine): LocalText | null {
  const carried = carriedBy(line)
  const block = carriedBlockOf(carried)
  switch (line.node.type.name) {
    case DOC.noteRule:
      return block?.kind === 'note' && block.rule ? markedOf(block.rule) : null
    case DOC.noteText:
      return block?.kind === 'note' ? block.text : null
    case DOC.heading:
      return isLocalText(carried) ? markedOf(carried) : null
    default:
      if (block) return block.kind === 'text' ? wordsOfText(block) : null
      return isLocalText(carried) ? carried : null
  }
}

function carrying(line: WordLine, words: LocalText | null): unknown {
  const note = carriedBlockOf(carriedBy(line))
  const was = note?.kind === 'note' ? note : { kind: 'note', text: bothLanguages('') }
  switch (line.node.type.name) {
    case DOC.noteRule:
      return { ...was, rule: plainOf(words ?? bothLanguages('')) }
    case DOC.noteText:
      return { ...was, text: words ?? bothLanguages('') }
    case DOC.heading:
      return words && plainOf(words)
    default:
      return attributeOf(line) === 'block' && words ? { kind: 'text', text: words } : words
  }
}

const sameWords = (one: LocalText | null, other: LocalText | null) =>
  one === other || (one?.en === other?.en && one?.ru === other?.ru)

const isInline = (step: Step, doc: Node | undefined): boolean => {
  if (step instanceof AttrStep || step instanceof AddMarkStep || step instanceof RemoveMarkStep)
    return true
  if (!(step instanceof ReplaceStep) || !doc) return false
  const { from, to, slice } = step
  return (
    slice.openStart === 0 &&
    slice.openEnd === 0 &&
    doc.resolve(from).sameParent(doc.resolve(to)) &&
    doc.resolve(from).parent.isTextblock
  )
}

const changesLines = (tr: Transaction) => !tr.steps.every((step, at) => isInline(step, tr.docs[at]))

interface Landing {
  readonly line: WordLine
  readonly heldText: boolean
}

function landingsOf(
  before: readonly WordLine[],
  after: readonly WordLine[],
  trs: readonly Transaction[],
): ReadonlyMap<WordLine, readonly Landing[]> {
  const landed = (from: number, side: 1 | -1): number | null => {
    let at = from
    for (const tr of trs) {
      const result = tr.mapping.mapResult(at, side)
      if (result.deleted) return null
      at = result.pos
    }
    return at
  }
  const landings = new Map<WordLine, Landing[]>()
  for (const line of before) {
    const start = line.at + 1
    const end = start + line.node.content.size
    const ends = start === end ? null : (landed(start, 1) ?? landed(end, -1))
    const opens = landed(line.at, 1)
    const at = ends ?? (opens === null ? null : opens + 1)
    if (at === null) continue
    const into = after.find((each) => each.at < at && at < each.at + each.node.nodeSize)
    if (!into) continue
    landings.set(into, [...(landings.get(into) ?? []), { line, heldText: ends !== null }])
  }
  return landings
}

function landedWords(landings: readonly Landing[]): LocalText | null {
  const held = landings.filter((each) => each.heldText)
  const texts = (held.length > 0 ? held : landings).flatMap(({ line }) => wordsOf(line) ?? [])
  const [only, ...more] = texts
  return only && more.length === 0 ? only : texts.length > 0 ? joinedText(texts) : null
}

const blockAt = (doc: Node, { at }: WordLine): number => doc.resolve(at).index(0)

function keepStyles(
  before: Node,
  after: Node,
  landings: ReadonlyMap<WordLine, readonly Landing[]>,
  tr: Transaction,
): void {
  if (before.childCount !== after.childCount) return
  for (const [line, [first]] of landings) {
    const index = blockAt(after, line)
    if (!first || blockAt(before, first.line) !== index) continue
    const [was, now] = [before.child(index), after.child(index)]
    const style: unknown = was.attrs['style']
    if (!style || was.type === now.type || now.attrs['style']) continue
    const top = after.resolve(line.at).before(1)
    tr.setNodeAttribute(top, 'style', style)
    if (now.firstChild?.type.name === DOC.step) tr.setNodeAttribute(line.at, 'style', null)
  }
}

function carryWords(
  trs: readonly Transaction[],
  before: Node,
  after: Node,
  tr: Transaction,
): Transaction | null {
  const [was, now] = [linesIn(before), linesIn(after)]
  const landings = landingsOf(was, now, trs)
  const landed = new Set([...landings.values()].flat().map(({ line }) => carriedBy(line)))
  for (const line of now) {
    const from = landings.get(line)
    const carried = carriedBy(line)
    const copied = !from && carried !== null && landed.has(carried)
    if (!from && !copied) continue
    const emptied =
      line.node.content.size === 0 &&
      now.length < was.length &&
      from?.every((each) => !each.heldText && each.line.node.content.size > 0)
    const words = from && !emptied ? landedWords(from) : null
    if (sameWords(words, wordsOf(line))) continue
    const current = tr.doc.nodeAt(line.carrierAt)
    if (!current) continue
    tr.setNodeAttribute(
      line.carrierAt,
      attributeOf(line),
      carrying({ ...line, carrier: current }, words),
    )
  }
  keepStyles(before, after, landings, tr)
  return tr.docChanged ? tr : null
}

type Edge = 'start' | 'end'

function withoutWordsAt(edge: Edge, nodes: Fragment): Fragment {
  const at = edge === 'start' ? 0 : nodes.childCount - 1
  const node = nodes.maybeChild(at)
  if (!node || node.isText) return nodes
  const { block, text, ...kept } = node.attrs
  const bare = {
    ...kept,
    ...(block === undefined ? {} : { block: node.isAtom ? block : null }),
    ...(text === undefined ? {} : { text: null }),
  }
  return nodes.replaceChild(
    at,
    node.type.create(bare, withoutWordsAt(edge, node.content), node.marks),
  )
}

function copiedWords(slice: Slice, { $from, $to }: Selection): Slice {
  const wholeStart = !$from.parent.isTextblock || $from.parentOffset === 0
  const wholeEnd = !$to.parent.isTextblock || $to.parentOffset === $to.parent.content.size
  const oneLine = $from.sameParent($to)
  let { content } = slice
  if (!wholeStart || (oneLine && !wholeEnd)) content = withoutWordsAt('start', content)
  if (!wholeEnd || (oneLine && !wholeStart)) content = withoutWordsAt('end', content)
  return new Slice(content, slice.openStart, slice.openEnd)
}

function pasteWholeLines(view: EditorView, { content }: Slice): boolean {
  const { $from, empty } = view.state.selection
  const first = content.firstChild
  const here = $from.parent
  const ontoBlankLine =
    empty &&
    $from.depth === 1 &&
    here.type.name === DOC.paragraph &&
    here.content.size === 0 &&
    !here.attrs['block']
  if (!ontoBlankLine || first?.type.name !== DOC.paragraph || !first.attrs['block']) return false
  const index = $from.index(0)
  if (!view.state.doc.canReplace(index, index + 1, content)) return false
  const at = $from.before()
  const tr = view.state.tr.replaceWith(at, at + here.nodeSize, content)
  tr.setSelection(Selection.near(tr.doc.resolve(at + content.size), -1))
  view.dispatch(keepingWords(tr.scrollIntoView()))
  return true
}

export const CarriedWords = Extension.create({
  name: 'carriedWords',
  addProseMirrorPlugins: () => [
    new Plugin({
      key: KEY,
      props: {
        transformCopied: (slice, view) => copiedWords(slice, view.state.selection),
        handlePaste: (view, _event, slice) => pasteWholeLines(view, slice),
      },
      appendTransaction: (trs, before, after) =>
        trs.some((tr) => tr.getMeta(KEY) || isHistoryTransaction(tr)) || !trs.some(changesLines)
          ? null
          : carryWords(trs, before.doc, after.doc, after.tr),
    }),
  ],
})
