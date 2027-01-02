export interface InlinePart {
  readonly text: string
  readonly bold?: true
  readonly italic?: true
  readonly href?: string
}

type Marks = Omit<InlinePart, 'text'>

const MARKED =
  /\\([\\*[\]])|\*\*((?:\\.|[^\\*]|\*(?!\*)(?:\\.|[^\\*])+\*)+)\*\*|\*((?:\\.|[^\\*])+)\*|\[((?:\\.|[^\\[\]])+)\]\(([^\s()]+)\)/gu
const SIGNS = /[\\*[\]]/g
const APP_PATH = /^\/(?!\/)/

export const isSafeHref = (href: string): boolean =>
  APP_PATH.test(href) || (URL.canParse(href) && new URL(href).protocol === 'https:')

const sameMarks = (a: InlinePart, b: InlinePart): boolean =>
  a.bold === b.bold && a.italic === b.italic && a.href === b.href

const joined = (parts: readonly InlinePart[]): InlinePart[] =>
  parts.reduce<InlinePart[]>((all, part) => {
    if (part.text === '') return all
    const last = all.at(-1)
    return last && sameMarks(last, part)
      ? [...all.slice(0, -1), { ...last, text: last.text + part.text }]
      : [...all, part]
  }, [])

function read(text: string, marks: Marks): InlinePart[] {
  const parts: InlinePart[] = []
  let from = 0
  for (const found of text.matchAll(MARKED)) {
    const [whole, sign, bold, italic, words, href] = found
    parts.push({ ...marks, text: text.slice(from, found.index) })
    if (sign !== undefined) parts.push({ ...marks, text: sign })
    else if (bold !== undefined) parts.push(...read(bold, { ...marks, bold: true }))
    else if (italic !== undefined) parts.push(...read(italic, { ...marks, italic: true }))
    else if (words !== undefined && href !== undefined)
      parts.push(...read(words, isSafeHref(href) ? { ...marks, href } : marks))
    from = found.index + whole.length
  }
  parts.push({ ...marks, text: text.slice(from) })
  return parts
}

export const inlineParts = (text: string): readonly InlinePart[] => joined(read(text, {}))

export const literalInline = (text: string): string => text.replace(SIGNS, '\\$&')

function grouped<K>(
  parts: readonly InlinePart[],
  keyOf: (part: InlinePart) => K,
): readonly (readonly [K, readonly InlinePart[]])[] {
  return parts.reduce<(readonly [K, readonly InlinePart[]])[]>((groups, part) => {
    const last = groups.at(-1)
    return last && last[0] === keyOf(part)
      ? [...groups.slice(0, -1), [last[0], [...last[1], part]]]
      : [...groups, [keyOf(part), [part]]]
  }, [])
}

function around(sign: string, words: string): string {
  const inner = words.trim()
  if (inner === '') return words
  const start = words.length - words.trimStart().length
  return `${words.slice(0, start)}${sign}${inner}${sign}${words.slice(start + inner.length)}`
}

const ENDS_ADDRESS: Readonly<Record<string, string>> = { '(': '%28', ')': '%29' }

const writtenAddress = (href: string): string =>
  href.replace(/[\s()]/g, (sign) => ENDS_ADDRESS[sign] ?? encodeURIComponent(sign))

type Words = (text: string) => string

interface Signs {
  readonly bold: string
  readonly italic: string
}

const OWN_SIGNS: Signs = { bold: '**', italic: '*' }

const italicWritten = (parts: readonly InlinePart[], wordsOf: Words, sign: string): string =>
  grouped(parts, (part) => part.italic === true)
    .map(([italic, run]) => {
      const words = run.map((part) => wordsOf(part.text)).join('')
      return italic ? around(sign, words) : words
    })
    .join('')

const boldWritten = (parts: readonly InlinePart[], wordsOf: Words, signs: Signs): string =>
  grouped(parts, (part) => part.bold === true)
    .map(([bold, run]) => {
      const words = italicWritten(run, wordsOf, signs.italic)
      return bold ? around(signs.bold, words) : words
    })
    .join('')

export const writtenInline = (
  parts: readonly InlinePart[],
  wordsOf: Words,
  signs: Signs = OWN_SIGNS,
): string =>
  grouped(joined(parts), (part) => part.href)
    .map(([href, run]) => {
      const words = boldWritten(run, wordsOf, signs)
      return href === undefined ? words : `[${words}](${writtenAddress(href)})`
    })
    .join('')

export const inlineText = (parts: readonly InlinePart[]): string =>
  writtenInline(parts, literalInline)

export interface BoldOpening {
  readonly lead: string
  readonly text: string
}

const isPlainBold = (part: InlinePart) =>
  part.bold === true && !part.italic && part.href === undefined

export function boldOpening(marked: string): BoldOpening | null {
  const [first, ...rest] = inlineParts(marked)
  if (!first || !isPlainBold(first) || !rest[0]?.text.startsWith(' ')) return null
  const text = inlineText(rest).trim()
  return text === '' ? null : { lead: first.text.trim(), text }
}
