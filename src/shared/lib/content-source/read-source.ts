import Markdoc, { type Node } from '@markdoc/markdoc'
import type { LocalText } from '@/shared/i18n'
import { refused, type Parsed } from '@/shared/lib/schema'
import type { Catalog, Catalogs } from './catalog'
import { filled, hasPlaceholder, placeholderProblem, segment, type ShownSegment } from './segment'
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

function inlineOf(nodes: readonly Node[]): Parsed<Inline> {
  const shown = new Map<number, string>()
  let count = 0
  const write = (each: readonly Node[]): Parsed<string> => {
    let src = ''
    for (const node of each) {
      if (node.type === 'text') {
        const content: unknown = node.attributes.content
        if (typeof content !== 'string') return refused(lineOf(node), 'Text without content')
        if (hasPlaceholder(content))
          return refused(lineOf(node), `"${content}" reads as a placeholder`)
        src += content
      } else if (node.type === 'softbreak') {
        src += ' '
      } else if (node.type === 'tag' && node.tag) {
        const n = ++count
        if (isPairedTag(node.tag)) {
          const inner = write(node.children)
          if (!inner.ok) return inner
          src += `<${n}>${inner.value}</${n}>`
        } else {
          const primary: unknown = node.attributes.primary
          if (typeof primary !== 'string')
            return refused(lineOf(node), `'${node.tag}' needs its value`)
          shown.set(n, primary)
          src += `<${n}/>`
        }
      } else {
        return refused(lineOf(node), `A line holds only text and the tags chord, note and ref`)
      }
    }
    return { ok: true, value: src }
  }
  const src = write(nodes)
  return src.ok ? { ok: true, value: { src: src.value.trimEnd(), shown } } : src
}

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

  text(context: string, nodes: readonly Node[]): Parsed<LocalText> {
    const inline = inlineOf(nodes)
    return inline.ok ? this.translate(context, inline.value) : inline
  }

  paragraph(node: Node, parent: string | null): Parsed<SourceBlock> {
    const data = dataOf(node.attributes, [])
    if (!data.ok) return data
    const [first, ...rest] = inlineChildren(node)
    if (first?.type === 'strong') {
      const lead = this.text('lead', first.children)
      if (!lead.ok) return lead
      const inline = inlineOf(rest)
      if (!inline.ok) return inline
      if (!inline.value.src.startsWith(' ') || inline.value.src.length < 2)
        return refused(lineOf(node), 'A bold lead is followed by the text it leads')
      const text = this.translate(parent ?? 'text', {
        src: inline.value.src.slice(1),
        shown: inline.value.shown,
      })
      if (!text.ok) return text
      return {
        ok: true,
        value: { kind: 'paragraph', lead: lead.value, text: text.value, data: data.value },
      }
    }
    const text = this.text(parent ?? 'text', inlineChildren(node))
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
    return this.text(parent ?? 'list', nodes)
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
        if (level !== 2) return refused(lineOf(node), 'A section starts with ## and its heading')
        const data = dataOf(node.attributes, ['level'])
        if (!data.ok) return data
        const text = this.text('heading', inlineChildren(node))
        return text.ok
          ? { ok: true, value: { kind: 'heading', text: text.value, data: data.value } }
          : text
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
  return (context, { src, shown }) => {
    const en = filled(src, shown)
    const entry = catalog[segment(context, src).hash]
    if (!entry || entry.state !== 'translated' || entry.tgt === '')
      return { ok: true, value: { en, ru: en } }
    const problem = placeholderProblem(src, entry.tgt)
    if (problem) return refused(src, problem)
    return { ok: true, value: { en, ru: filled(entry.tgt, shown) } }
  }
}

export const readSource = (source: string, catalogs: Catalogs): Parsed<SourceDocument> =>
  readWith(source, translated(catalogs.ru))

export function extractSegments(source: string): Parsed<readonly ShownSegment[]> {
  const segments: ShownSegment[] = []
  const read = readWith(source, (context, { src, shown }) => {
    segments.push({ ...segment(context, src), shown })
    const en = filled(src, shown)
    return { ok: true, value: { en, ru: en } }
  })
  return read.ok ? { ok: true, value: segments } : read
}
