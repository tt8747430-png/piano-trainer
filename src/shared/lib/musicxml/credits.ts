import { childrenOf, childOf, textOf, type XmlElement } from './xml'

const PLACEHOLDERS: ReadonlySet<string> = new Set(['subtitle', 'untertitel', 'подзаголовок'])

const typeOf = (credit: XmlElement): string =>
  textOf(childOf(credit, 'credit-type')).trim().toLowerCase()

export const oneLine = (words: string): string => words.replace(/\s+/g, ' ').trim()

const ARRANGED_BY =
  /^(?:arr\.|arr(?:anged|angement)? by|arrangement:|переложение|перел\.|аранжировка|аранж\.|обработка|обр\.)[\s:]*(?=\S)/i

const BARE_COPYRIGHT = /^(?:copyright|©|\(c\)|\s)*$/i

export const together = (named: readonly string[]): string | undefined =>
  [...new Set(named.filter(Boolean))].join(', ') || undefined

export function musicBy(credits: readonly string[]): {
  readonly composer?: string | undefined
  readonly arranger?: string | undefined
} {
  const lines = credits.flatMap((credit) => credit.split('\n')).map(oneLine)
  return {
    composer: together(lines.filter((line) => !ARRANGED_BY.test(line))),
    arranger: together(
      lines.filter((line) => ARRANGED_BY.test(line)).map((line) => line.replace(ARRANGED_BY, '')),
    ),
  }
}

export const copyrightOf = (rights: readonly string[]): string | undefined =>
  together(rights.filter((each) => !BARE_COPYRIGHT.test(each)))

export const UNTYPED = ''

export function creditOf(
  root: XmlElement,
  type: 'title' | 'subtitle' | typeof UNTYPED,
): string | undefined {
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

export interface ScoreCredits {
  readonly movement?: string
  readonly subtitle?: string
  readonly opus?: string
  readonly composer?: string
  readonly lyricist?: string
  readonly arranger?: string
  readonly translator?: string
  readonly rights?: string
  readonly source?: string
}
