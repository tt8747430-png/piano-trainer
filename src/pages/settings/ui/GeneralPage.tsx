import { useTranslation } from 'react-i18next'
import {
  DAILY_GOALS,
  selectDailyGoal,
  selectKeyboard,
  selectLocale,
  useSettings,
  useSettingsStoreApi,
} from '@/entities/settings'
import { TypingSwitch, setKeyboard } from '@/features/playback'
import { setDailyGoal, setLocale } from '@/features/preferences'
import { ShortcutsButton } from '@/features/shortcuts-help'
import { LOCALES } from '@/shared/i18n'
import { hasFinePointer } from '@/shared/lib'
import { MIDDLE_C_NAMES, NOTE_NAMINGS } from '@/shared/lib/music'
import { Group, Choice, Row, Stepper } from '@/shared/ui'
import { SettingsScreen, UpdateRows, useSettingsDialog } from '@/widgets/settings-screen'

export function GeneralPage() {
  const { t } = useTranslation(['settings', 'common'])
  const settings = useSettingsStoreApi()
  const locale = useSettings(selectLocale)
  const { middleC, noteNaming } = useSettings(selectKeyboard)
  const dailyGoal = useSettings(selectDailyGoal)
  const inDialog = useSettingsDialog() !== null
  const middleCs = MIDDLE_C_NAMES.map((value) => ({ value, label: value }))
  const namings = NOTE_NAMINGS.map((value) => ({ value, label: t(`notes.namings.${value}`) }))
  const languages = LOCALES.map((value) => ({ value, label: t(`language.${value}`) }))
  return (
    <SettingsScreen title={t('pages.general')}>
      {inDialog ? (
        <Group title={t('language.label')}>
          <Row
            as="static"
            title={t('language.app')}
            setting="locale"
            control={
              <div className="w-60 shrink-0 py-1.5">
                <Choice
                  label={t('language.app')}
                  value={locale}
                  options={languages}
                  onChange={(value) => setLocale(settings, value)}
                />
              </div>
            }
          />
        </Group>
      ) : (
        <Group>
          <Choice
            field="under"
            setting="locale"
            label={t('language.label')}
            value={locale}
            options={languages}
            onChange={(value) => setLocale(settings, value)}
          />
        </Group>
      )}
      {inDialog ? (
        <Group title={t('notes.label')}>
          <Row
            as="static"
            title={t('notes.middleC')}
            setting="keyboard.middleC"
            control={
              <div className="w-60 shrink-0 py-1.5">
                <Choice
                  label={t('notes.middleC')}
                  value={middleC}
                  options={middleCs}
                  onChange={(value) => setKeyboard(settings, { middleC: value })}
                />
              </div>
            }
          />
          <Row
            as="static"
            title={t('notes.naming')}
            setting="keyboard.noteNaming"
            control={
              <div className="w-75 shrink-0 py-1.5">
                <Choice
                  label={t('notes.naming')}
                  value={noteNaming}
                  options={namings}
                  onChange={(value) => setKeyboard(settings, { noteNaming: value })}
                />
              </div>
            }
          />
        </Group>
      ) : (
        <Group title={t('notes.label')}>
          <Choice
            field="under"
            setting="keyboard.middleC"
            label={t('notes.middleC')}
            value={middleC}
            options={middleCs}
            onChange={(value) => setKeyboard(settings, { middleC: value })}
          />
          <Choice
            field="under"
            setting="keyboard.noteNaming"
            label={t('notes.naming')}
            value={noteNaming}
            options={namings}
            onChange={(value) => setKeyboard(settings, { noteNaming: value })}
          />
        </Group>
      )}
      <Group title={t('goal.label')}>
        <Row
          as="static"
          title={t('goal.row')}
          setting="dailyGoal"
          control={
            <Stepper
              label={t('goal.row')}
              value={DAILY_GOALS.indexOf(dailyGoal)}
              min={0}
              max={DAILY_GOALS.length - 1}
              format={(at) => {
                const minutes = DAILY_GOALS[at] ?? 0
                return minutes === 0 ? t('goal.off') : t('goal.minutes', { minutes })
              }}
              wide
              onChange={(at) => setDailyGoal(settings, DAILY_GOALS[at] ?? dailyGoal)}
              decrease={t('goal.shorter')}
              increase={t('goal.longer')}
            />
          }
        />
      </Group>
      {hasFinePointer() ? (
        <Group title={t('pages.computerKeys')} info={t('common:keyboardSettings.typingInfo')}>
          <TypingSwitch />
          <ShortcutsButton />
        </Group>
      ) : null}
      <Group title={t('about.update.label')}>
        <UpdateRows />
      </Group>
    </SettingsScreen>
  )
}
