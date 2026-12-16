import * as v from 'valibot'
import { PATTERN_IDS } from '@/entities/pattern/@x/progression-library'
import { readsAsNumerals } from '@/shared/lib/music'
import { chordSize, churchMode, parseRow, textFor, type Parsed } from '@/shared/lib/schema'

export const PROGRESSION_STYLES = [
  'pop',
  'rock',
  'jazz',
  'blues',
  'classical',
  'soul',
  'gospel',
  'modal',
  'theory',
] as const
export type ProgressionStyle = (typeof PROGRESSION_STYLES)[number]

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
    style: v.picklist(PROGRESSION_STYLES),
    name: text,
    character: text,
    pattern: v.optional(v.picklist(PATTERN_IDS)),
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

export type LibraryProgression = v.InferOutput<typeof published>
type LinesOf<P> = P extends unknown ? Pick<P, Extract<keyof P, 'major' | 'minor'>> : never
export type ModeLines = LinesOf<LibraryProgression>
export type ProgressionDetails = Omit<LibraryProgression, 'major' | 'minor'>

export const parseProgression = (id: string, body: unknown): Parsed<LibraryProgression> =>
  parseRow(published, id, body)

export const parseProgressionDraft = (id: string, body: unknown): Parsed<LibraryProgression> =>
  parseRow(drafted, id, body)

export const blankProgression = (id: string, name: string): LibraryProgression => ({
  id,
  style: 'pop',
  major: 'I IV V I',
  name: { en: name, ru: '' },
  character: { en: '', ru: '' },
})
