import { childrenOf, childOf, textOf, type XmlElement } from './xml'

const PLACEHOLDERS: ReadonlySet<string> = new Set(['subtitle', 'untertitel', 'подзаголовок'])

const typeOf = (credit: XmlElement): string =>
  textOf(childOf(credit, 'credit-type')).trim().toLowerCase()

const oneLine = (words: string): string => words.replace(/\s+/g, ' ').trim()

export function creditOf(root: XmlElement, type: 'title' | 'subtitle'): string | undefined {
  const credits = childrenOf(root, 'credit').filter(
    (each) => (each.attrs.page ?? '1') === '1' && typeOf(each) === type,
  )
  const words = credits.map((credit) =>
    oneLine(
      childrenOf(credit, 'credit-words')
        .flatMap(({ children }) => children)
        .map((each) => (typeof each === 'string' ? each : textOf(each)))
        .join(''),
    ),
  )
  return words.find((each) => each !== '')
}

export function subtitleOf(
  root: XmlElement,
  ...others: readonly (string | undefined)[]
): string | undefined {
  const subtitle = creditOf(root, 'subtitle')
  return subtitle && !PLACEHOLDERS.has(subtitle.toLowerCase()) && !others.includes(subtitle)
    ? subtitle
    : undefined
}
