import { noteNamingIn, type SettingsStore } from '@/entities/settings'
import type { Locale } from '@/shared/i18n'

export function setLocale(store: SettingsStore, locale: Locale): void {
  store.setState((was) => ({
    locale,
    keyboard:
      was.keyboard.noteNaming === noteNamingIn(was.locale)
        ? { ...was.keyboard, noteNaming: noteNamingIn(locale) }
        : was.keyboard,
  }))
}
