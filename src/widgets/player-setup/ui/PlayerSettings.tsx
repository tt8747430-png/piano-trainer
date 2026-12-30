import { formatPercent, useLocale } from '@piano/ui/lib'
import { Link } from '@tanstack/react-router'
import { Metronome } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import {
  SPEED_STEPS,
  selectPlayback,
  selectSound,
  useSettings,
  useSettingsStoreApi,
} from '@/entities/settings'
import { setPlayback, setSound } from '@/features/preferences'
import { Choice, Group, Row, settingTip, Slider } from '@piano/ui'

const VOLUME_STEP = 5

export function PlayerPlayback({ children }: { children?: ReactNode }) {
  const { t } = useTranslation(['player', 'music'])
  const locale = useLocale()
  const settings = useSettingsStoreApi()
  const playback = useSettings(selectPlayback)
  const click = useSettings((state) => selectSound(state).click)
  return (
    <div className="flex flex-col gap-4">
      {children}
      <Group>
        <Row
          as="link"
          title={t('settingsPage.metronome')}
          icon={Metronome}
          paint="grass"
          render={<Link to="/practice/metronome" />}
        />
        <div className="px-4 pt-3">
          <Slider
            className="pb-3"
            step={VOLUME_STEP}
            said={(percent) => formatPercent(locale, percent)}
            label={t('sound.click')}
            setting="sound.click"
            value={click}
            onChange={(percent) => setSound(settings, { click: percent })}
          />
        </div>
      </Group>
      <Group
        title={t('settingsPage.speedStep')}
        info={settingTip(t('settingsPage.speedStepDetail'), t('settingsPage.speedStepInfo'))}
        setting="playback.speedStep"
      >
        <Choice
          look="rows"
          label={t('settingsPage.speedStep')}
          value={String(playback.speedStep)}
          options={SPEED_STEPS.map((step) => ({
            value: String(step),
            label: formatPercent(locale, step),
          }))}
          onChange={(step) =>
            setPlayback(settings, {
              speedStep: SPEED_STEPS.find((each) => String(each) === step) ?? playback.speedStep,
            })
          }
        />
      </Group>
    </div>
  )
}
