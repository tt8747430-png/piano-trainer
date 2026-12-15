import type { TFunction } from 'i18next'
import type { Locale } from '@/shared/i18n'
import type { MenuAction } from '@/shared/ui'

const LANGUAGE_NAMES: Readonly<Record<Locale, string>> = { en: 'English', ru: 'Русский' }

export function languageActions(
  value: Locale,
  onChange: (locale: Locale) => void,
  t: TFunction<'learn'>,
): MenuAction[] {
  return (['en', 'ru'] as const).map((locale) => ({
    key: `language-${locale}`,
    group: t('edit.doc.language'),
    label: LANGUAGE_NAMES[locale],
    checked: locale === value,
    onSelect: () => onChange(locale),
  }))
}
