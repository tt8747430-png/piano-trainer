import { escapeXml } from '@piano/music/notation'

export interface XmlElement {
  readonly name: string
  readonly attrs: Readonly<Record<string, string>>
  readonly children: readonly (XmlElement | string)[]
}

export class XmlError extends Error {
  override readonly name = 'XmlError'
}

const NAMED: Readonly<Record<string, string>> = {
  lt: '<',
  gt: '>',
  amp: '&',
  quot: '"',
  apos: "'",
}

const DECLARED = /^<\?xml[^>]*\sencoding\s*=\s*["']([\w.:-]+)["']/i

function encodingOf(bytes: Uint8Array): string {
  const [first, second] = bytes
  if ((first === 0xff && second === 0xfe) || (first === 0x3c && second === 0)) return 'utf-16le'
  if ((first === 0xfe && second === 0xff) || (first === 0 && second === 0x3c)) return 'utf-16be'
  const start = new TextDecoder('latin1').decode(bytes.subarray(0, 200))
  const declared = DECLARED.exec(start)?.[1] ?? 'utf-8'
  return /^(utf|ucs|iso-10646)/i.test(declared) ? 'utf-8' : declared
}

export function decodeXml(bytes: Uint8Array): string {
  const encoding = encodingOf(bytes)
  try {
    return new TextDecoder(encoding).decode(bytes)
  } catch {
    return new TextDecoder().decode(bytes)
  }
}

const LAST_CHARACTER = 0x10ffff

function unescape(text: string): string {
  return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (whole, name: string) => {
    if (!name.startsWith('#')) return NAMED[name] ?? whole
    const code = /^#x/i.test(name)
      ? Number.parseInt(name.slice(2), 16)
      : Number.parseInt(name.slice(1), 10)
    return code <= LAST_CHARACTER ? String.fromCodePoint(code) : whole
  })
}

const STYLED_TEXT: ReadonlySet<string> = new Set(['text', 'b', 'i', 'u', 's', 'sub', 'sup', 'font'])

const NAME = /[A-Za-z_:][-\w.:]*/y
const SPACE = /\s*/y
const ATTR = /([A-Za-z_:][-\w.:]*)\s*=\s*("([^"]*)"|'([^']*)')/y

export function parseXml(text: string): XmlElement {
  let at = 0
  const fail = (what: string): never => {
    throw new XmlError(`${what} at ${at}`)
  }
  const skip = (open: string, close: string) => {
    const end = text.indexOf(close, at + open.length)
    if (end < 0) fail(`Unclosed ${open}`)
    at = end + close.length
  }
  const skipDoctype = () => {
    let depth = 0
    for (; at < text.length; at += 1) {
      const char = text[at]
      if (char === '[') depth += 1
      else if (char === ']') depth -= 1
      else if (char === '>' && depth === 0) {
        at += 1
        return
      }
    }
    fail('Unclosed doctype')
  }
  const skipMisc = (): boolean => {
    if (text.startsWith('<!--', at)) skip('<!--', '-->')
    else if (text.startsWith('<?', at)) skip('<?', '?>')
    else if (text.startsWith('<!DOCTYPE', at) || text.startsWith('<!doctype', at)) skipDoctype()
    else return false
    return true
  }
  const name = (): string => {
    NAME.lastIndex = at
    const match = NAME.exec(text)
    if (!match) return fail('Expected a name')
    at = NAME.lastIndex
    return match[0]
  }
  const space = () => {
    SPACE.lastIndex = at
    SPACE.exec(text)
    at = SPACE.lastIndex
  }
  const element = (): XmlElement => {
    at += 1
    const tag = name()
    const attrs: Record<string, string> = {}
    for (;;) {
      space()
      if (text.startsWith('/>', at)) {
        at += 2
        return { name: tag, attrs, children: [] }
      }
      if (text[at] === '>') {
        at += 1
        break
      }
      ATTR.lastIndex = at
      const match = ATTR.exec(text)
      if (!match?.[1]) return fail(`Broken attribute in <${tag}>`)
      attrs[match[1]] = unescape(match[3] ?? match[4] ?? '')
      at = ATTR.lastIndex
    }
    const children: (XmlElement | string)[] = []
    let blank = ''
    for (;;) {
      if (at >= text.length) return fail(`Unclosed <${tag}>`)
      if (text.startsWith('</', at)) {
        at += 2
        const closing = name()
        if (closing !== tag) fail(`</${closing}> closes <${tag}>`)
        space()
        if (text[at] !== '>') fail(`Broken </${tag}>`)
        at += 1
        if (children.length === 0 && blank) children.push(blank)
        return { name: tag, attrs, children }
      }
      if (text.startsWith('<![CDATA[', at)) {
        const end = text.indexOf(']]>', at)
        if (end < 0) fail('Unclosed CDATA')
        children.push(text.slice(at + 9, end))
        at = end + 3
      } else if (skipMisc()) {
        continue
      } else if (text[at] === '<') {
        children.push(element())
      } else {
        const end = text.indexOf('<', at)
        const run = text.slice(at, end < 0 ? text.length : end)
        if (run.trim() === '' && !STYLED_TEXT.has(tag)) blank = run
        else children.push(unescape(run))
        at = end < 0 ? text.length : end
      }
    }
  }
  if (text.charCodeAt(0) === 0xfeff) at = 1
  for (;;) {
    space()
    if (!skipMisc()) break
  }
  if (text[at] !== '<') fail('No root element')
  return element()
}

export const elementsOf = (element: XmlElement): readonly XmlElement[] =>
  element.children.filter((child) => typeof child !== 'string')

export const childrenOf = (element: XmlElement, name: string): XmlElement[] =>
  element.children.filter(
    (child): child is XmlElement => typeof child !== 'string' && child.name === name,
  )

export const childOf = (element: XmlElement, name: string): XmlElement | undefined =>
  childrenOf(element, name)[0]

export function childAt(element: XmlElement, ...path: string[]): XmlElement | undefined {
  let at: XmlElement | undefined = element
  for (const name of path) at = at && childOf(at, name)
  return at
}

export const rawText = (element: XmlElement): string =>
  element.children.map((child) => (typeof child === 'string' ? child : rawText(child))).join('')

export const textOf = (element: XmlElement | undefined): string =>
  element === undefined
    ? ''
    : element.children
        .map((child) => (typeof child === 'string' ? child : textOf(child)))
        .join('')
        .trim()

export const textAt = (element: XmlElement, ...path: string[]): string | undefined => {
  const found = childAt(element, ...path)
  return found ? textOf(found) : undefined
}

export const numberAt = (element: XmlElement, ...path: string[]): number | undefined => {
  const text = textAt(element, ...path)
  if (text === undefined || text === '') return undefined
  const value = Number(text)
  return Number.isFinite(value) ? value : undefined
}

export type Attributes = Readonly<Record<string, string | number | undefined>>

const attributesOf = (attrs: Attributes): string =>
  Object.entries(attrs)
    .filter((entry): entry is [string, string | number] => entry[1] !== undefined)
    .map(([key, value]) => ` ${key}="${escapeXml(String(value))}"`)
    .join('')

export function tag(name: string, attrs: Attributes = {}, ...body: readonly string[]): string {
  const written = attributesOf(attrs)
  const inside = body.join('')
  return inside === '' ? `<${name}${written}/>` : `<${name}${written}>${inside}</${name}>`
}

export const text = (name: string, value: string | number, attrs: Attributes = {}): string =>
  `<${name}${attributesOf(attrs)}>${escapeXml(String(value))}</${name}>`
