import { isOneOf } from '@/shared/lib'

export const LOCALES = ['en', 'ru'] as const
export type Locale = (typeof LOCALES)[number]

export const isLocale = isOneOf(LOCALES)
