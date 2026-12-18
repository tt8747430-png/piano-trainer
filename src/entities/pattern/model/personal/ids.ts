import type { Locale, LocalText } from '@/shared/i18n'
import { isRecord } from '@/shared/lib'

export type PersonalPatternId = `pattern-${number}`

export const PATTERN_NAME_MAX = 40

const PERSONAL_PATTERN = /^pattern-[1-9]\d*$/

export const isPersonalPatternId = (value: unknown): value is PersonalPatternId =>
  typeof value === 'string' && PERSONAL_PATTERN.test(value)

export const personalPatternId = (number: number): PersonalPatternId => `pattern-${number}`

export const personalNumber = (id: PersonalPatternId): number =>
  Number(id.slice(id.indexOf('-') + 1))

const SAVED_PATTERN = /^my-([1-9]\d*)$/

export function renamePattern(id: string): string {
  const number = SAVED_PATTERN.exec(id)?.[1]
  return number === undefined ? id : personalPatternId(Number(number))
}

export function keptName(text: string): string | null {
  const name = text.trim()
  return name.length > 0 && name.length <= PATTERN_NAME_MAX ? name : null
}

export const bothLanguages = (name: string): LocalText => ({ en: name, ru: name })

export const inLocale = (text: LocalText, locale: Locale, words: string): LocalText => ({
  ...text,
  [locale]: words,
})

export function keptText(value: unknown): LocalText | null {
  if (!isRecord(value)) return null
  const en = typeof value['en'] === 'string' ? keptName(value['en']) : null
  const ru = typeof value['ru'] === 'string' ? keptName(value['ru']) : null
  return en === null || ru === null ? null : { en, ru }
}
