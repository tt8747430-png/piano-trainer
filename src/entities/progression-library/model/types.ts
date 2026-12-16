import { isRecord } from '@/shared/lib'
import type { PatternId } from '@/entities/pattern/@x/progression-library'
import { isLocalText, isWrittenText, type LocalText } from '@/shared/i18n'
import { readsAsNumerals, type ChordSize, type ChurchMode } from '@/shared/lib/music'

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

export type ModeLines =
  | { readonly major: string; readonly minor?: string }
  | { readonly major?: undefined; readonly minor: string }

export type LibraryProgression = ModeLines & ProgressionDetails

export interface ProgressionDetails {
  readonly id: string
  readonly style: ProgressionStyle
  readonly name: LocalText
  readonly character: LocalText
  readonly pattern?: PatternId
  readonly size?: ChordSize
  readonly mode?: ChurchMode
}

export function readsAsProgression(id: string, body: unknown): body is LibraryProgression {
  if (!isRecord(body)) return false
  const progression = body
  const { major, minor } = progression
  return (
    progression.id === id &&
    PROGRESSION_STYLES.some((style) => style === progression.style) &&
    isWrittenText(progression.name) &&
    isWrittenText(progression.character) &&
    (major !== undefined || minor !== undefined) &&
    (major === undefined || readsAsNumerals(major)) &&
    (minor === undefined || readsAsNumerals(minor))
  )
}

export function isProgressionDraft(id: string, body: unknown): body is LibraryProgression {
  if (!isRecord(body)) return false
  const draft = body
  return (
    draft.id === id &&
    PROGRESSION_STYLES.some((style) => style === draft.style) &&
    isLocalText(draft.name) &&
    isLocalText(draft.character) &&
    (draft.major === undefined || typeof draft.major === 'string') &&
    (draft.minor === undefined || typeof draft.minor === 'string')
  )
}

export const blankProgression = (id: string, name: string): LibraryProgression => ({
  id,
  style: 'pop',
  major: 'I IV V I',
  name: { en: name, ru: '' },
  character: { en: '', ru: '' },
})
