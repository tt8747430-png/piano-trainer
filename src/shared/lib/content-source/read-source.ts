import type { LocalText } from '@piano/ui/lib'
import Markdoc, { type Node } from '@markdoc/markdoc'
import { inlineText, isSafeHref, type InlinePart } from '@/shared/lib/inline-markup'
import { refused, type Parsed } from '@/shared/lib/schema'
import { segmentsIn, type Catalog, type Catalogs } from './catalog'
import { filled, hasPlaceholder, placeholderProblem, type ShownSegment } from './segment'
import {
  isDataValue,
  type DataHash,
  type DataValue,
  type SourceBlock,
  type SourceDocument,
} from './source-tree'
import { FRONT_TEXTS, isPairedTag, MARKDOC_CONFIG, textAttributes } from './tags'

const lineOf = (node: Node): string => `line ${(node.lines[0] ?? 0) + 1}`

interface Inline {
  readonly src: string
  readonly shown: ReadonlyMap<number, string>
}

type Translate = (context: string, inline: Inline) => Parsed<LocalText>

export function everyRead<T>(items: readonly Parsed<T>[]): Parsed<readonly T[]> {
  const values: T[] = []
  for (const item of items) {
    if (!item.ok) return item
    values.push(item.value)
  }
  return { ok: true, value: values }
}

type Marks = Omit<InlinePart, 'text'>

function marksOf(node: Node, marks: Marks): Parsed<Marks> | null {
  if (node.type === 'strong') return { ok: true, value: { ...marks, bold: true } }
  if (node.type === 'em') return { ok: true, value: { ...marks, italic: true } }
  if (node.type !== 'link') return null
  const href: unknown = node.attributes.href
  return typeof href === 'string' && isSafeHref(href)
    ? { ok: true, value: { ...marks, href } }
    : refused(lineOf(node), 'A link opens a page of the app (/…) or an https address')
}

function inlineOf(nodes: readonly Node[], marked: boolean): Parsed<Inline> {
  const shown = new Map<number, string>()
  let count = 0
  const partsOf = (each: readonly Node[], marks: Marks): Parsed<readonly InlinePart[]> => {
    const parts: InlinePart[] = []
    for (const node of each) {
      const inner = marked ? marksOf(node, marks) : null
      if (inner) {
        const held = inner.ok ? partsOf(node.children, inner.value) : inner
        if (!held.ok) return held
        parts.push(...held.value)
      } else if (node.type === 'text') {
        const content: unknown = node.attributes.content
        if (typeof content !== 'string') return refused(lineOf(node), 'Text without content')
        if (hasPlaceholder(content))
          return refused(lineOf(node), `"${content}" reads as a placeholder`)
        parts.push({ ...marks, text: content })
      } else if (node.type === 'softbreak') {
        parts.push({ ...marks, text: ' ' })
      } else if (node.type === 'tag' && node.tag) {
        const n = ++count
        if (isPairedTag(node.tag)) {
          const held = partsOf(node.children, marks)
          if (!held.ok) return held
          parts.push({ ...marks, text: `<${n}>` }, ...held.value, { ...marks, text: `</${n}>` })
        } else {
          const primary: unknown = node.attributes.primary
          if (typeof primary !== 'string')
            return refused(lineOf(node), `'${node.tag}' needs its value`)
          shown.set(n, primary)
          parts.push({ ...marks, text: `<${n}/>` })
        }
      } else {
        return refused(
          lineOf(node),
          marked
            ? 'A line holds text, bold, italic, links and the tags chord, note and ref'
            : 'A line holds only text and the tags chord, note and ref',
        )
      }
    }
    return { ok: true, value: parts }
  }
  const parts = partsOf(nodes, {})
  if (!parts.ok) return parts
  const src = marked ? inlineText(parts.value) : parts.value.map(({ text }) => text).join('')
  return { ok: true, value: { src: src.trimEnd(), shown } }
}

const isPlain = (nodes: readonly Node[]): boolean =>
  nodes.every(({ type }) => type === 'text' || type === 'softbreak' || type === 'tag')

const inlineChildren = (node: Node): readonly Node[] =>
  node.children.flatMap((child) => (child.type === 'inline' ? child.children : []))

function dataOf(attributes: Record<string, unknown>, leave: readonly string[]): Parsed<DataHash> {
  const data: Record<string, DataValue> = {}
  for (const [key, value] of Object.entries(attributes)) {
    if (leave.includes(key)) continue
    if (!isDataValue(value)) return refused(key, 'Write a plain value')
    data[key] = value
  }
  return { ok: true, value: data }
}

class Reader {
  private readonly translate: Translate

  constructor(translate: Translate) {
    this.translate = translate
  }

  text(context: string, nodes: readonly Node[], marked: boolean): Parsed<LocalText> {
    const inline = inlineOf(nodes, marked)
    return inline.ok ? this.translate(context, inline.value) : inline
  }

  paragraph(node: Node, parent: string | null): Parsed<SourceBlock> {
    const data = dataOf(node.attributes, ['lead'])
    if (!data.ok) return data
    const nodes = inlineChildren(node)
    const [first, ...rest] = nodes
    const leads = parent === null && node.attributes.lead !== false
    if (leads && first?.type === 'strong' && isPlain(first.children)) {
      const inline = inlineOf(rest, true)
      if (!inline.ok) return inline
      const { src, shown } = inline.value
      if (src.startsWith(' ') && src.length > 1) {
        const lead = this.text('lead', first.children, false)
        if (!lead.ok) return lead
        const text = this.translate('text', { src: src.slice(1), shown })
        if (!text.ok) return text
        return {
          ok: true,
          value: { kind: 'paragraph', lead: lead.value, text: text.value, data: data.value },
        }
      }
    }
    const text = this.text(parent ?? 'text', nodes, true)
    if (!text.ok) return text
    return { ok: true, value: { kind: 'paragraph', text: text.value, data: data.value } }
  }

  item(node: Node, parent: string | null): Parsed<LocalText> {
    const nodes = node.children.flatMap((child) =>
      child.type === 'paragraph'
        ? inlineChildren(child)
        : child.type === 'inline'
          ? child.children
          : [],
    )
    return this.text(parent ?? 'list', nodes, true)
  }

  tag(node: Node, name: string): Parsed<SourceBlock> {
    const named = textAttributes(name, false)
    const data = dataOf(node.attributes, named)
    if (!data.ok) return data
    const texts: Record<string, LocalText> = {}
    for (const key of named) {
      const value: unknown = node.attributes[key]
      if (value === undefined) continue
      if (typeof value !== 'string') return refused(key, 'Write the text in quotes')
      const text = this.translate(`${name}.${key}`, { src: value, shown: new Map() })
      if (!text.ok) return text
      texts[key] = text.value
    }
    const body = this.blocks(node.children, name)
    if (!body.ok) return body
    return {
      ok: true,
      value: { kind: 'tag', name, data: data.value, texts, body: body.value },
    }
  }

  block(node: Node, parent: string | null): Parsed<SourceBlock> {
    switch (node.type) {
      case 'heading': {
        const level: unknown = node.attributes.level
        if (level !== 2 && level !== 3)
          return refused(
            lineOf(node),
            'A section starts with ## and its heading, a part of it with ###',
          )
        const kind = level === 2 ? 'heading' : 'subheading'
        const data = dataOf(node.attributes, ['level'])
        if (!data.ok) return data
        const text = this.text(kind, inlineChildren(node), false)
        return text.ok ? { ok: true, value: { kind, text: text.value, data: data.value } } : text
      }
      case 'paragraph':
        return this.paragraph(node, parent)
      case 'list': {
        const items = everyRead(node.children.map((item) => this.item(item, parent)))
        return items.ok ? { ok: true, value: { kind: 'list', items: items.value } } : items
      }
      case 'tag':
        return node.tag ? this.tag(node, node.tag) : refused(lineOf(node), 'A tag without a name')
      default:
        return refused(lineOf(node), `Markdown ${node.type} is not part of a lesson`)
    }
  }

  blocks(nodes: readonly Node[], parent: string | null): Parsed<readonly SourceBlock[]> {
    return everyRead(nodes.map((node) => this.block(node, parent)))
  }
}

const FRONT_LINE = /^([A-Za-z][\w-]*):\s*(.*)$/

function jsonOf(text: string): Parsed<DataValue> {
  try {
    const value: unknown = JSON.parse(text)
    return isDataValue(value) ? { ok: true, value } : refused(text, 'Write a plain value')
  } catch (error) {
    if (error instanceof SyntaxError) return refused(text, 'Write the value as JSON')
    throw error
  }
}

function frontOf(
  raw: string,
  translate: Translate,
): Parsed<Pick<SourceDocument, 'front' | 'texts'>> {
  const front: Record<string, DataValue> = {}
  const texts: Record<string, LocalText> = {}
  for (const line of raw.split('\n')) {
    if (line.trim() === '') continue
    const [, key, value] = FRONT_LINE.exec(line) ?? []
    if (key === undefined || value === undefined)
      return refused('front matter', `"${line}" is not key: value`)
    const parsed = jsonOf(value)
    if (!parsed.ok) return refused(key, parsed.problem)
    if (!FRONT_TEXTS.includes(key)) {
      front[key] = parsed.value
      continue
    }
    if (typeof parsed.value !== 'string') return refused(key, 'Write the text in quotes')
    const text = translate(key, { src: parsed.value, shown: new Map() })
    if (!text.ok) return text
    texts[key] = text.value
  }
  return { ok: true, value: { front, texts } }
}

function readWith(source: string, translate: Translate): Parsed<SourceDocument> {
  const ast = Markdoc.parse(source)
  const [error] = Markdoc.validate(ast, MARKDOC_CONFIG).filter(
    ({ error: { level } }) => level === 'error' || level === 'critical',
  )
  if (error) return refused(`line ${(error.lines[0] ?? 0) + 1}`, error.error.message)
  const raw: unknown = ast.attributes.frontmatter
  const front = frontOf(typeof raw === 'string' ? raw : '', translate)
  if (!front.ok) return front
  const body = new Reader(translate).blocks(ast.children, null)
  return body.ok ? { ok: true, value: { ...front.value, body: body.value } } : body
}

function translated(catalog: Catalog): Translate {
  const next = segmentsIn(catalog)
  return (context, { src, shown }) => {
    const en = filled(src, shown)
    const entry = catalog[next(context, src).hash]
    if (!entry || entry.state !== 'translated' || entry.tgt === '')
      return { ok: true, value: { en, ru: en } }
    const problem = placeholderProblem(src, entry.tgt)
    if (problem) return refused(src, problem)
    return { ok: true, value: { en, ru: filled(entry.tgt, shown) } }
  }
}

export const readSource = (source: string, catalogs: Catalogs): Parsed<SourceDocument> =>
  readWith(source, translated(catalogs.ru))

export function extractSegments(
  source: string,
  catalogs: Catalogs,
): Parsed<readonly ShownSegment[]> {
  const next = segmentsIn(catalogs.ru)
  const segments: ShownSegment[] = []
  const read = readWith(source, (context, { src, shown }) => {
    segments.push({ ...next(context, src), shown })
    const en = filled(src, shown)
    return { ok: true, value: { en, ru: en } }
  })
  return read.ok ? { ok: true, value: segments } : read
}
