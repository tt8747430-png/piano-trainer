import i18n, { type Namespace, type TFunction } from 'i18next'
import { createElement, use, useCallback, useMemo, type ReactNode } from 'react'
import { I18nextProvider, initReactI18next } from 'react-i18next'
import { en } from './locales/en'
import { inEveryLocale, type LocalText } from './local-text'
import { LOCALES, type Locale } from './locale'
import type { LocaleResources } from './types'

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
  resources: { en },
  lng: 'en',
  fallbackLng: 'en',
  ns: [...NAMESPACES],
  defaultNS: 'common',
  interpolation: { escapeValue: false },
  initAsync: false,
})
i18n.services.formatter?.add('lowercase', (value: string, lng) => value.toLocaleLowerCase(lng))

const LATER_LOCALES: Readonly<Record<Exclude<Locale, 'en'>, () => Promise<LocaleResources>>> = {
  ru: () => import('./locales/ru').then((module) => module.ru),
}

const ENGLISH_READY = Promise.resolve()
const readying = new Map<Locale, Promise<void>>()

export function localeReady(locale: Locale): Promise<void> {
  if (locale === 'en') return ENGLISH_READY
  const known = readying.get(locale)
  if (known) return known
  const loading = LATER_LOCALES[locale]().then((resources) => {
    for (const [namespace, words] of Object.entries(resources))
      i18n.addResourceBundle(locale, namespace, words, true, true)
  })
  readying.set(locale, loading)
  return loading
}

let allReady: Promise<void> | undefined

export function allLocalesReady(): Promise<void> {
  allReady ??= Promise.all(LOCALES.map(localeReady)).then(() => undefined)
  return allReady
}

export function useFixedT<N extends Namespace>(locale: Locale, namespace: N): TFunction<N> {
  use(localeReady(locale))
  return i18n.getFixedT(locale, namespace)
}

export function useEveryLocale<N extends Namespace>(
  namespace: N,
): (say: (t: TFunction<N>) => string) => LocalText {
  use(allLocalesReady())
  return useCallback(
    (say) => inEveryLocale((locale) => say(i18n.getFixedT(locale, namespace))),
    [namespace],
  )
}

export function InLocale({ locale, children }: { locale: Locale; children: ReactNode }) {
  use(localeReady(locale))
  const scoped = useMemo(() => {
    const clone = i18n.cloneInstance({ lng: locale })
    void clone.changeLanguage(locale)
    return clone
  }, [locale])
  return createElement(I18nextProvider, { i18n: scoped }, children)
}

export { i18n }

export { formatDecimal, formatPercent } from './format-number'
export { useListFormat } from './format-list'
export { isLocalText, localText, type LocalText } from './local-text'
export { LOCALES, type Locale } from './locale'
export { useLocale } from './use-locale'
export { useBarName } from './use-bar-name'
export { useKeyName } from './use-key-name'
export { useScaleName } from './use-scale-name'
