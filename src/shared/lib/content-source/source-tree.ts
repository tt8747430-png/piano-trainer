import type { LocalText } from '@/shared/i18n'

export type DataValue = string | number | boolean | readonly DataValue[] | DataHash

export interface DataHash {
  readonly [key: string]: DataValue
}

export type Texts = Readonly<Record<string, LocalText>>

interface SourceHeading {
  readonly kind: 'heading'
  readonly text: LocalText
  readonly data: DataHash
}

interface SourceSubheading {
  readonly kind: 'subheading'
  readonly text: LocalText
  readonly data: DataHash
}

interface SourceParagraph {
  readonly kind: 'paragraph'
  readonly lead?: LocalText
  readonly text: LocalText
  readonly data: DataHash
}

interface SourceList {
  readonly kind: 'list'
  readonly items: readonly LocalText[]
}

export interface SourceTag {
  readonly kind: 'tag'
  readonly name: string
  readonly data: DataHash
  readonly texts: Texts
  readonly body: readonly SourceBlock[]
}

export type SourceBlock =
  SourceHeading | SourceSubheading | SourceParagraph | SourceList | SourceTag

export interface SourceDocument {
  readonly front: DataHash
  readonly texts: Texts
  readonly body: readonly SourceBlock[]
}

export const isDataHash = (value: DataValue): value is DataHash =>
  typeof value === 'object' && !Array.isArray(value)

export function isDataValue(value: unknown): value is DataValue {
  if (typeof value === 'string' || typeof value === 'boolean') return true
  if (typeof value === 'number') return Number.isFinite(value)
  if (Array.isArray(value)) return value.every(isDataValue)
  if (typeof value !== 'object' || value === null) return false
  if (Object.getPrototypeOf(value) !== Object.prototype) return false
  return Object.values(value).every(isDataValue)
}
