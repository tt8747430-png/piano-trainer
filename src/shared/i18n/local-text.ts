import { isRecord } from '@/shared/lib'
import { LOCALES, type Locale, type LocalText } from '@piano/ui/lib'

export const isLocalText = (value: unknown): value is LocalText =>
  isRecord(value) && LOCALES.every((locale) => typeof value[locale] === 'string')

export const localText = (text: LocalText, locale: Locale): string => text[locale]

export const inEveryLocale = (say: (locale: Locale) => string): LocalText => ({
  en: say('en'),
  ru: say('ru'),
})

export const bothLanguages = (words: string): LocalText => inEveryLocale(() => words)

export const inLocale = (text: LocalText, locale: Locale, words: string): LocalText => ({
  ...text,
  [locale]: words,
})
