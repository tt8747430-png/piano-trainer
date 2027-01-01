import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  progressionLine,
  progressionMode,
  progressionsByStyle,
  useProgressions,
  type Progression,
  type ProgressionStyle,
} from '@/entities/progression-library'
import { localText } from '@/shared/i18n'
import { Choice, Group, Row } from '@piano/ui'
import { useLocale } from '@piano/ui/lib'

export function ProgressionPick({
  minor,
  sameModeOnly = false,
  onPick,
}: {
  minor: boolean
  sameModeOnly?: boolean
  onPick(progression: Progression): void
}) {
  const { t } = useTranslation('practice')
  const locale = useLocale()
  const all = useProgressions()
  const groups = progressionsByStyle(
    sameModeOnly ? all.filter((each) => progressionMode(each, minor) === minor) : all,
  ).filter((group) => group.progressions.length > 0)
  const [style, setStyle] = useState<ProgressionStyle>(groups[0]?.style ?? '')
  const shown = groups.find((group) => group.style === style) ?? groups[0]
  return (
    <>
      <Choice
        look="chips"
        label={t('chordPlayer.progressions')}
        value={shown?.style ?? ''}
        options={groups.map((group) => ({
          value: group.style,
          label: localText(group.name, locale),
        }))}
        onChange={setStyle}
      />
      <Group list label={t('chordPlayer.progressions')}>
        {shown?.progressions.map((progression) => (
          <li key={progression.id}>
            <Row
              title={localText(progression.name, locale)}
              detail={progressionLine(progression, progressionMode(progression, minor))}
              onClick={() => onPick(progression)}
            />
          </li>
        ))}
      </Group>
    </>
  )
}
