import * as v from 'valibot'
import type { LocalText } from '@/shared/i18n'
import { readsAsNumerals, type ChordSize, type ChurchMode } from '@/shared/lib/music'
import {
  chordSize,
  churchMode,
  contentOrder,
  filledText,
  parseRow,
  textFor,
  type Parsed,
} from '@/shared/lib/schema'

export type ProgressionStyle = string

interface ProgressionDetails {
  readonly id: string
  readonly style: ProgressionStyle
  readonly name: LocalText
  readonly character?: LocalText
  readonly pattern?: string
  readonly size?: ChordSize
  readonly mode?: ChurchMode
}

type ProgressionLines =
  | { readonly major: string; readonly minor?: string }
  | { readonly major?: undefined; readonly minor: string }

export type Progression = ProgressionDetails & ProgressionLines

const numerals = (published: boolean) =>
  published
    ? v.pipe(
        v.string(),
        v.check((line) => readsAsNumerals(line), 'Expected a line of numerals such as I IV V I'),
      )
    : v.string()

function progressionSchemas(published: boolean) {
  const text = textFor(published)
  const line = numerals(published)
  const details = {
    id: v.string(),
    order: contentOrder,
    style: filledText,
    name: text,
    character: text,
    pattern: v.optional(filledText),
    size: v.optional(chordSize),
    mode: v.optional(churchMode),
  }
  const progression = v.union([
    v.strictObject({ ...details, major: line, minor: v.optional(line) }),
    v.strictObject({ ...details, major: v.optional(v.undefined()), minor: line }),
  ])
  return progression
}

const published = progressionSchemas(true)
const drafted = progressionSchemas(false)

export const progressionSchema = published

export type CatalogProgression = v.InferOutput<typeof published>

export const parseProgression = (id: string, body: unknown): Parsed<CatalogProgression> =>
  parseRow(published, id, body)

export const parseProgressionDraft = (id: string, body: unknown): Parsed<CatalogProgression> =>
  parseRow(drafted, id, body)
