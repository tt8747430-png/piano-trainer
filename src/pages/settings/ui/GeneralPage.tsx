import { useTranslation } from 'react-i18next'
import { selectLocale, useSettings, useSettingsStoreApi } from '@/entities/settings'
import { TypingSwitch } from '@/features/live-keyboard'
import { setLocale } from '@/features/set-preference'
import { ShortcutsButton } from '@/features/shortcuts-help'
import { LOCALES } from '@/shared/i18n'
import { hasFinePointer } from '@/shared/lib'
import { GroupRow, GroupSegmented, Segmented, SettingsGroup } from '@/shared/ui'
import { SettingsScreen, UpdateRows, useSettingsDialog } from '@/widgets/settings-screen'

export function GeneralPage() {
  const { t } = useTranslation(['settings', 'common'])
  const settings = useSettingsStoreApi()
  const locale = useSettings(selectLocale)
  const inDialog = useSettingsDialog() !== null
  const languages = LOCALES.map((value) => ({ value, label: t(`language.${value}`) }))
  return (
    <SettingsScreen title={t('pages.general')}>
      {inDialog ? (
        <SettingsGroup flush title={t('language.label')}>
          <GroupRow label={t('language.app')} setting="locale">
            <div className="w-60 shrink-0 py-1.5">
              <Segmented
                label={t('language.app')}
                value={locale}
                options={languages}
                onChange={(value) => setLocale(settings, value)}
              />
            </div>
          </GroupRow>
        </SettingsGroup>
      ) : (
        <SettingsGroup flush>
          <GroupSegmented
            setting="locale"
            label={t('language.label')}
            value={locale}
            options={languages}
            onChange={(value) => setLocale(settings, value)}
          />
        </SettingsGroup>
      )}
      {hasFinePointer() ? (
        <SettingsGroup
          flush
          title={t('pages.computerKeys')}
          info={`${t('common:keyboardSettings.typingNote')} ${t('common:keyboardSettings.typingHint')}`}
        >
          <TypingSwitch />
          <ShortcutsButton />
        </SettingsGroup>
      ) : null}
      <SettingsGroup flush title={t('about.update.label')}>
        <UpdateRows />
      </SettingsGroup>
    </SettingsScreen>
  )
}
