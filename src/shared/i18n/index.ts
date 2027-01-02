import i18n, { type BackendModule, type FlatNamespace, type TFunction } from 'i18next'
import { createElement, use, useCallback, useMemo, type ReactNode } from 'react'
import { I18nextProvider, initReactI18next } from 'react-i18next'
import common from './locales/en/common.json'
import { isLocale, LOCALES, type Locale, type LocalText } from '@piano/ui/lib'
import { inEveryLocale } from './local-text'
import { midSentence } from './mid-sentence'
import { withShortWordsJoined } from './short-words'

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
] as const satisfies readonly FlatNamespace[]

const SHELL_NAMESPACES = [
  'common',
  'settings',
  'search',
] as const satisfies readonly FlatNamespace[]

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
      (module) =>
        done(null, locale === 'ru' ? withShortWordsJoined(module.default) : module.default),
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
i18n.services.formatter?.add('decimalComma', (value: string | number) =>
  String(value).replace('.', ','),
)

const loading = new Map<string, Promise<void>>()
const failed = new Set<string>()

const missingWords = (locales: readonly Locale[], namespaces: readonly FlatNamespace[]) =>
  namespaces.filter((namespace) =>
    locales.some((locale) => !i18n.hasResourceBundle(locale, namespace)),
  )

function wordsReady(
  locales: readonly Locale[],
  namespaces: readonly FlatNamespace[],
): Promise<void> {
  const key = `${locales.join()}|${namespaces.join()}`
  const known = loading.get(key)
  if (known) return known
  const missing = missingWords(locales, namespaces)
  const loaded =
    missing.length === 0
      ? Promise.resolve()
      : new Promise<void>((resolve, reject) => {
          i18n.services.backendConnector.reload([...locales], missing, (problem: unknown) => {
            if (problem) reject(problem instanceof Error ? problem : new Error(String(problem)))
            else resolve()
          })
        })
  loading.set(key, loaded)
  loaded.catch(() => failed.add(key))
  return loaded
}

function askForWords(
  locales: readonly Locale[],
  namespaces: readonly FlatNamespace[],
): Promise<void> {
  failed.forEach((key) => loading.delete(key))
  failed.clear()
  return wordsReady(locales, namespaces)
}

let coming: Locale | undefined
i18n.on('languageChanged', () => {
  coming = undefined
})

export function localeReady(locale: Locale): Promise<void> {
  coming = locale
  return askForWords([locale], SHELL_NAMESPACES).catch((thrown: unknown) => {
    coming = undefined
    throw thrown
  })
}

export function preloadWords(namespaces: readonly FlatNamespace[]): Promise<void> {
  const locale = coming ?? i18n.language
  return isLocale(locale) ? askForWords([locale], namespaces) : Promise.resolve()
}

export function everyLocaleReady(namespaces: readonly FlatNamespace[]): Promise<void> {
  return wordsReady(LOCALES, namespaces)
}

export function allLocalesReady(): Promise<void> {
  return everyLocaleReady(NAMESPACES)
}

const HERE = Object.assign(Promise.resolve(), { status: 'fulfilled', value: undefined })

function useWords(locales: readonly Locale[], namespaces: readonly FlatNamespace[]) {
  use(missingWords(locales, namespaces).length > 0 ? wordsReady(locales, namespaces) : HERE)
}

export function useFixedT<N extends FlatNamespace>(locale: Locale, namespace: N): TFunction<N> {
  useWords([locale], [namespace])
  return i18n.getFixedT(locale, namespace)
}

export function useEveryLocale<N extends FlatNamespace>(
  namespace: N,
): (say: (t: TFunction<N>) => string) => LocalText {
  useWords(LOCALES, [namespace])
  return useCallback(
    (say) => inEveryLocale((locale) => say(i18n.getFixedT(locale, namespace))),
    [namespace],
  )
}

export function InLocale({ locale, children }: { locale: Locale; children: ReactNode }) {
  useWords([locale], SHELL_NAMESPACES)
  const scoped = useMemo(() => {
    const clone = i18n.cloneInstance({ lng: locale })
    void clone.changeLanguage(locale)
    return clone
  }, [locale])
  return createElement(I18nextProvider, { i18n: scoped }, children)
}

export { i18n }

export {
  bothLanguages,
  inEveryLocale,
  inLocale,
  isLocalText,
  localText,
  writtenTitle,
} from './local-text'
export { useBarName } from './use-bar-name'
export { useQualityName } from './use-quality-name'
export { useVoicingName } from './use-voicing-name'
export {
  useScaleGroups,
  useScaleKindName,
  useScaleName,
  useScaleNameAfterRoot,
} from './use-scale-name'
