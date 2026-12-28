import type { Locale } from '@piano/ui/lib'
import type { TFunction } from 'i18next'
import type { MenuAction } from '@piano/ui'

const LANGUAGE_NAMES: Readonly<Record<Locale, string>> = { en: 'English', ru: 'Русский' }

export function languageActions(
  value: Locale,
  onChange: (locale: Locale) => void,
  t: TFunction<'learn'>,
): MenuAction[] {
  return (['en', 'ru'] as const).map((locale) => ({
    key: `language-${locale}`,
    heading: t('edit.doc.language'),
    label: LANGUAGE_NAMES[locale],
    checked: locale === value,
    onSelect: () => onChange(locale),
  }))
}
