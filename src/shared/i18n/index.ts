import i18n, { type BackendModule, type Namespace, type TFunction } from 'i18next'
import { createElement, use, useCallback, useMemo, type ReactNode } from 'react'
import { I18nextProvider, initReactI18next } from 'react-i18next'
import common from './locales/en/common.json'
import { inEveryLocale, type LocalText } from './local-text'
import { isLocale, LOCALES, type Locale } from './locale'
import { midSentence } from './mid-sentence'

export const NAMESPACES = [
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
  'design',
  'legal',
] as const satisfies readonly Namespace[]

const SHELL_NAMESPACES = ['common', 'settings', 'search'] as const satisfies readonly Namespace[]

const SOURCES = import.meta.glob<{ readonly default: object }>('./locales/*/*.json')

const fromSources: BackendModule = {
  type: 'backend',
  init: () => undefined,
  read(locale, namespace, done) {
    const load = SOURCES[`./locales/${locale}/${namespace}.json`]
    if (!load) {
      done(new Error(`No ${locale} words for ${namespace}`), false)
      return
    }
    load().then(
      (module) => done(null, module.default),
      (thrown: unknown) =>
        done(thrown instanceof Error ? thrown : new Error(String(thrown)), false),
    )
  },
}

void i18n
  .use(fromSources)
  .use(initReactI18next)
  .init({
    resources: { en: { common } },
    partialBundledLanguages: true,
    lng: 'en',
    fallbackLng: false,
    ns: ['common'],
    defaultNS: 'common',
    interpolation: { escapeValue: false },
    initAsync: false,
  })

i18n.services.formatter?.add('midSentence', midSentence)
i18n.services.formatter?.add('lowercase', (value: string, lng) => value.toLocaleLowerCase(lng))

const loading = new Map<string, Promise<void>>()

function wordsReady(locales: readonly Locale[], namespaces: readonly Namespace[]): Promise<void> {
  const key = `${locales.join()}|${namespaces.join()}`
  const known = loading.get(key)
  if (known) return known
  const loaded = new Promise<void>((resolve, reject) => {
    i18n.services.backendConnector.load([...locales], [...namespaces], (failed: unknown) => {
      if (failed) reject(failed instanceof Error ? failed : new Error(String(failed)))
      else resolve()
    })
  })
  loading.set(key, loaded)
  return loaded
}

export function localeReady(locale: Locale): Promise<void> {
  return wordsReady([locale], SHELL_NAMESPACES)
}

export function preloadWords(namespaces: readonly Namespace[]): Promise<void> {
  const locale = i18n.language
  return isLocale(locale) ? wordsReady([locale], namespaces) : Promise.resolve()
}

export function everyLocaleReady(namespaces: readonly Namespace[]): Promise<void> {
  return wordsReady(LOCALES, namespaces)
}

export function allLocalesReady(): Promise<void> {
  return everyLocaleReady(NAMESPACES)
}

export function useFixedT<N extends Namespace>(locale: Locale, namespace: N): TFunction<N> {
  use(wordsReady([locale], [namespace]))
  return i18n.getFixedT(locale, namespace)
}

export function useEveryLocale<N extends Namespace>(
  namespace: N,
): (say: (t: TFunction<N>) => string) => LocalText {
  use(wordsReady(LOCALES, [namespace]))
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
export { useTonicName } from './use-tonic-name'
export { KeyLetters, NoteSpelling, useKeyLabel, useNoteSpelling } from './note-spelling'
export { useQualityName } from './use-quality-name'
export { useVoicingName } from './use-voicing-name'
export { useScaleKindName, useScaleName, useScaleNameAfterRoot } from './use-scale-name'
