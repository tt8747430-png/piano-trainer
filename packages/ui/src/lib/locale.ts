import { isOneOf } from './is-one-of'

export const LOCALES = ['en', 'ru'] as const
export type Locale = (typeof LOCALES)[number]

export const isLocale = isOneOf(LOCALES)

export type LocalText = Readonly<Record<Locale, string>>
