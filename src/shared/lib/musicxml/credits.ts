import { childrenOf, childOf, textOf, type XmlElement } from './xml'

const PLACEHOLDERS: ReadonlySet<string> = new Set(['subtitle', 'untertitel', 'подзаголовок'])

const typeOf = (credit: XmlElement): string =>
  textOf(childOf(credit, 'credit-type')).trim().toLowerCase()

export const oneLine = (words: string): string => words.replace(/\s+/g, ' ').trim()

const ARRANGED_BY =
  /^(?:arr\.|arr(?:anged|angement)? by|arrangement:|переложение|перел\.|аранжировка|аранж\.|обработка|обр\.)[\s:]*(?=\S)/i

const BARE_COPYRIGHT = /^(?:copyright|©|\(c\)|\s)*$/i

export function musicBy(credit: string | undefined): { composer?: string; arranger?: string } {
  const lines = (credit ?? '').split('\n').map(oneLine).filter(Boolean)
  const composer = lines.filter((line) => !ARRANGED_BY.test(line)).join(', ')
  const arranger = lines.find((line) => ARRANGED_BY.test(line))?.replace(ARRANGED_BY, '')
  return { ...(composer ? { composer } : {}), ...(arranger ? { arranger } : {}) }
}

export const copyrightOf = (rights: string | undefined): string | undefined =>
  rights === undefined || BARE_COPYRIGHT.test(rights) ? undefined : rights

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
