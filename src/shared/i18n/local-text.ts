import { isRecord } from '@/shared/lib'
import { LOCALES, type Locale } from './locale'

export type LocalText = Readonly<Record<Locale, string>>

export const isLocalText = (value: unknown): value is LocalText =>
  isRecord(value) && LOCALES.every((locale) => typeof value[locale] === 'string')

export const isWrittenText = (value: unknown): value is LocalText =>
  isLocalText(value) && LOCALES.every((locale) => value[locale].trim() !== '')

export const localText = (text: LocalText, locale: Locale): string => text[locale]

export const inEveryLocale = (say: (locale: Locale) => string): LocalText => ({
  en: say('en'),
  ru: say('ru'),
})
