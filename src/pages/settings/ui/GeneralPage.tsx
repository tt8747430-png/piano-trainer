import { useTranslation } from 'react-i18next'
import { selectKeyboard, selectLocale, useSettings, useSettingsStoreApi } from '@/entities/settings'
import { TypingSwitch } from '@/features/live-keyboard'
import { setKeyboard, setLocale } from '@/features/set-preference'
import { ShortcutsButton } from '@/features/shortcuts-help'
import { LOCALES } from '@/shared/i18n'
import { hasFinePointer } from '@/shared/lib'
import { MIDDLE_C_NAMES, NOTE_NAMINGS } from '@/shared/lib/music'
import { GroupRow, GroupSegmented, Segmented, SettingsGroup } from '@/shared/ui'
import { SettingsScreen, UpdateRows, useSettingsDialog } from '@/widgets/settings-screen'

export function GeneralPage() {
  const { t } = useTranslation(['settings', 'common'])
  const settings = useSettingsStoreApi()
  const locale = useSettings(selectLocale)
  const { middleC, noteNaming } = useSettings(selectKeyboard)
  const inDialog = useSettingsDialog() !== null
  const middleCs = MIDDLE_C_NAMES.map((value) => ({ value, label: value }))
  const namings = NOTE_NAMINGS.map((value) => ({ value, label: t(`notes.namings.${value}`) }))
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
      {inDialog ? (
        <SettingsGroup flush title={t('notes.label')}>
          <GroupRow label={t('notes.middleC')} setting="keyboard.middleC">
            <div className="w-60 shrink-0 py-1.5">
              <Segmented
                label={t('notes.middleC')}
                value={middleC}
                options={middleCs}
                onChange={(value) => setKeyboard(settings, { middleC: value })}
              />
            </div>
          </GroupRow>
          <GroupRow label={t('notes.naming')} setting="keyboard.noteNaming">
            <div className="w-75 shrink-0 py-1.5">
              <Segmented
                label={t('notes.naming')}
                value={noteNaming}
                options={namings}
                onChange={(value) => setKeyboard(settings, { noteNaming: value })}
              />
            </div>
          </GroupRow>
        </SettingsGroup>
      ) : (
        <SettingsGroup flush title={t('notes.label')}>
          <GroupSegmented
            setting="keyboard.middleC"
            label={t('notes.middleC')}
            value={middleC}
            options={middleCs}
            onChange={(value) => setKeyboard(settings, { middleC: value })}
          />
          <GroupSegmented
            setting="keyboard.noteNaming"
            label={t('notes.naming')}
            value={noteNaming}
            options={namings}
            onChange={(value) => setKeyboard(settings, { noteNaming: value })}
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
