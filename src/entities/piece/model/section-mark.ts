import type { PatternId } from '@/entities/pattern/@x/piece'
import type { LocalText } from '@/shared/i18n'
import { isSectionKind, type SectionKind } from '@/shared/lib/arrangement'
import { isMeter, type Meter } from '@/shared/lib/music'
import { isKeyText, type KeyText } from './key-text'

export interface SectionMark {
  readonly kind: SectionKind
  readonly n?: number
  readonly label?: string
  readonly last?: true
  readonly detail?: LocalText
  readonly key?: KeyText
  readonly meter?: Meter
  readonly pattern?: PatternId
}

export interface MarkedSection {
  readonly mark: SectionMark
  readonly from: number
  readonly lines: readonly string[]
}

const TOKEN = /\{(?:"(?:[^"\\]|\\.)*"|[^}"])*\}|"(?:[^"\\]|\\.)*"|\S+/g
const FIELD = /([a-z]+)(?:=("(?:[^"\\]|\\.)*"|[^\s"]+))?/gy
const BARE = /^[^\s"{}=]+$/

export const lineTokens = (line: string): string[] => line.match(TOKEN) ?? []

export const isSectionToken = (token: string): boolean =>
  token.startsWith('{') && token.endsWith('}')

export const isWordsToken = (token: string): boolean =>
  token.length > 1 && token.startsWith('"') && token.endsWith('"')

function stringOf(written: string): string | null {
  try {
    const read: unknown = JSON.parse(written)
    return typeof read === 'string' ? read : null
  } catch {
    return null
  }
}

export const wordsOfToken = (token: string): string | null =>
  isWordsToken(token) ? stringOf(token) : null

export const wordsToken = (words: string): string => JSON.stringify(words)

const valueText = (value: string): string => (BARE.test(value) ? value : JSON.stringify(value))

const readValue = (written: string | undefined): string | null =>
  written === undefined ? null : written.startsWith('"') ? stringOf(written) : written

function fieldsOf(inner: string): Map<string, string | null> | null {
  const fields = new Map<string, string | null>()
  let at = 0
  while (at < inner.length) {
    while (inner[at] === ' ') at += 1
    if (at >= inner.length) break
    FIELD.lastIndex = at
    const found = FIELD.exec(inner)
    if (!found || fields.has(found[1] ?? '')) return null
    const [, name = '', written] = found
    const value = readValue(written)
    if (written !== undefined && value === null) return null
    fields.set(name, value)
    at = FIELD.lastIndex
    if (at < inner.length && inner[at] !== ' ') return null
  }
  return fields
}

const COUNT = /^[1-9]\d*$/

export function readSectionMark(token: string): SectionMark | null {
  if (!isSectionToken(token)) return null
  const fields = fieldsOf(token.slice(1, -1))
  const [kind] = fields?.keys() ?? []
  if (!fields || kind === undefined || fields.get(kind) !== null || !isSectionKind(kind))
    return null
  const mark: {
    -readonly [K in keyof SectionMark]: SectionMark[K]
  } = { kind }
  const { en, ru } = { en: fields.get('en'), ru: fields.get('ru') }
  for (const [name, value] of fields) {
    if (name === kind) continue
    if (name === 'last' && value === null) mark.last = true
    else if (name === 'n' && value !== null && COUNT.test(value)) mark.n = Number(value)
    else if (name === 'label' && value) mark.label = value
    else if (name === 'key' && isKeyText(value)) mark.key = value
    else if (name === 'meter' && isMeter(value)) mark.meter = value
    else if (name === 'pattern' && value) mark.pattern = value
    else if ((name === 'en' || name === 'ru') && typeof en === 'string' && typeof ru === 'string')
      mark.detail = { en, ru }
    else return null
  }
  return mark
}

export function sectionToken(mark: SectionMark): string {
  const fields = [
    mark.kind,
    ...(mark.n === undefined ? [] : [`n=${mark.n}`]),
    ...(mark.last ? ['last'] : []),
    ...(mark.label === undefined ? [] : [`label=${valueText(mark.label)}`]),
    ...(mark.key === undefined ? [] : [`key=${mark.key}`]),
    ...(mark.meter === undefined ? [] : [`meter=${mark.meter}`]),
    ...(mark.pattern === undefined ? [] : [`pattern=${valueText(mark.pattern)}`]),
    ...(mark.detail === undefined
      ? []
      : [`en=${valueText(mark.detail.en)}`, `ru=${valueText(mark.detail.ru)}`]),
  ]
  return `{${fields.join(' ')}}`
}

export function lineMark(line: string): SectionMark | null {
  const [first] = lineTokens(line)
  return first === undefined ? null : readSectionMark(first)
}

export function unmarkedLine(line: string): string {
  const tokens = lineTokens(line)
  const [first] = tokens
  return first !== undefined && isSectionToken(first) ? tokens.slice(1).join(' ') : line
}

export const markedLine = (mark: SectionMark | null, line: string): string =>
  mark === null ? unmarkedLine(line) : `${sectionToken(mark)} ${unmarkedLine(line)}`

export function markedSections(lines: readonly string[]): MarkedSection[] {
  const sections: { mark: SectionMark; from: number; lines: string[] }[] = []
  lines.forEach((line, at) => {
    const mark = lineMark(line)
    const current = sections.at(-1)
    if (mark !== null || !current)
      sections.push({ mark: mark ?? { kind: 'verse' }, from: at, lines: [line] })
    else current.lines.push(line)
  })
  return sections
}

export const sectionMarks = (lines: readonly string[]): SectionMark[] =>
  markedSections(lines).map(({ mark }) => mark)
