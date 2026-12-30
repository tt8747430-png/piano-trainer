import { LOCALES, useNoteName } from '@piano/ui/lib'
import { useTranslation } from 'react-i18next'
import {
  DAILY_GOALS,
  selectDailyGoal,
  selectKeyboard,
  selectLocale,
  useSettings,
  useSettingsStoreApi,
} from '@/entities/settings'
import { setKeyboard } from '@/features/playback'
import { setDailyGoal, setLocale } from '@/features/preferences'
import { MIDDLE_C_NAMES, NOTE_NAMINGS, note } from '@piano/music'
import { Group, Choice, Row, Stepper } from '@piano/ui'
import { SettingsScreen, UpdateRows } from '@/widgets/settings-screen'

export function GeneralPage() {
  const { t } = useTranslation(['settings', 'common'])
  const settings = useSettingsStoreApi()
  const locale = useSettings(selectLocale)
  const { middleC, noteNaming } = useSettings(selectKeyboard)
  const dailyGoal = useSettings(selectDailyGoal)
  const nameNote = useNoteName()
  const middleCs = MIDDLE_C_NAMES.map((value) => ({
    value,
    label: value.replace('C', nameNote(note('C'))),
  }))
  const namings = NOTE_NAMINGS.map((value) => ({ value, label: t(`notes.namings.${value}`) }))
  const languages = LOCALES.map((value) => ({ value, label: t(`language.${value}`) }))
  return (
    <SettingsScreen title={t('pages.general')}>
      <Group>
        <Choice
          field
          setting="locale"
          label={t('language.label')}
          value={locale}
          options={languages}
          onChange={(value) => setLocale(settings, value)}
        />
      </Group>
      <Group title={t('notes.label')}>
        <Choice
          field
          setting="keyboard.middleC"
          label={t('notes.middleC')}
          value={middleC}
          options={middleCs}
          onChange={(value) => setKeyboard(settings, { middleC: value })}
        />
        <Choice
          field
          setting="keyboard.noteNaming"
          label={t('notes.naming')}
          value={noteNaming}
          options={namings}
          onChange={(value) => setKeyboard(settings, { noteNaming: value })}
        />
      </Group>
      <Group title={t('goal.label')}>
        <Row
          as="static"
          title={t('goal.row')}
          setting="dailyGoal"
          control={
            <Stepper
              label={t('goal.row')}
              value={dailyGoal}
              values={DAILY_GOALS}
              format={(minutes) => (minutes === 0 ? t('goal.off') : t('goal.minutes', { minutes }))}
              onChange={(minutes) => setDailyGoal(settings, minutes)}
              decrease={t('goal.shorter')}
              increase={t('goal.longer')}
            />
          }
        />
      </Group>
      <Group setting="appUpdate" title={t('about.update.label')}>
        <UpdateRows />
      </Group>
    </SettingsScreen>
  )
}
