import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import { en } from './locales/en'
import { ru } from './locales/ru'

const NAMESPACES = [
  'common',
  'songs',
  'piece',
  'player',
  'music',
  'learn',
  'practice',
  'quiz',
  'search',
  'settings',
  'editor',
  'account',
  'admin',
  'legal',
] as const

void i18n.use(initReactI18next).init({
  resources: { en, ru },
  lng: 'en',
  fallbackLng: 'en',
  ns: [...NAMESPACES],
  defaultNS: 'common',
  interpolation: { escapeValue: false },
  initAsync: false,
})
i18n.services.formatter?.add('lowercase', (value: string, lng) => value.toLocaleLowerCase(lng))

export { i18n }

export { formatDecimal, formatPercent } from './format-number'
export { isLocalText, isWrittenText, localText, type LocalText } from './local-text'
export { LOCALES, type Locale } from './locale'
export { useLocale } from './use-locale'
export { useBarName } from './use-bar-name'
export { useKeyName } from './use-key-name'
export { useScaleName } from './use-scale-name'
