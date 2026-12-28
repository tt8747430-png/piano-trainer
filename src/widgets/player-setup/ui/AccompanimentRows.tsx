import { useLocale } from '@piano/ui/lib'
import { useTranslation } from 'react-i18next'
import { followsInversion, usePatternsRepository, requirePattern } from '@/entities/pattern'
import { PROGRESSION_VOICINGS } from '@/entities/settings'
import { localText } from '@/shared/i18n'
import { Picker, Group, Row } from '@piano/ui'
import { useSetup } from './setup-context'
import { SETUP_PAGE_HOOK } from './dom-hooks'

const INVERSIONS = [
  [0, 'root'],
  [1, 'first'],
  [2, 'second'],
  [3, 'third'],
] as const

export function AccompanimentRows() {
  const { t } = useTranslation(['player', 'music'])
  const locale = useLocale()
  const patterns = usePatternsRepository()
  const { figures, fit, openPage, onFigures } = useSetup()
  const pattern = figures.pattern === 'chart' ? null : requirePattern(patterns, figures.pattern)
  const name = pattern ? localText(pattern.name, locale) : t('fromChart')
  const follows = followsInversion(patterns, figures, fit.chart)
  const own = figures.lh !== null || figures.rh !== null
  return (
    <Group label={t('player:accompaniment')}>
      <Row
        as="select"
        title={t('pattern')}
        value={own ? t('yourMix', { pattern: name }) : name}
        onClick={() => openPage('pattern')}
        {...SETUP_PAGE_HOOK.on('pattern')}
      />
      <Row
        as="static"
        title={t('music:position.first')}
        control={
          <Picker
            look="quiet"
            align="end"
            reason={follows ? undefined : t('inversion.own')}
            label={t('music:position.first')}
            value={figures.inversion ?? 0}
            options={INVERSIONS.map(([value, name]) => ({
              value,
              label: t(`music:inversionName.${name}`),
            }))}
            onChange={(next) => onFigures({ inversion: next === 0 ? undefined : next })}
          />
        }
      />
      <Row
        as="static"
        title={t('music:position.voicing.label')}
        control={
          <Picker
            look="quiet"
            align="end"
            label={t('music:position.voicing.label')}
            value={figures.nearest ? 'led' : 'block'}
            options={PROGRESSION_VOICINGS.map((each) => ({
              value: each,
              label: t(`music:position.voicing.${each}`),
            }))}
            onChange={(next) => onFigures({ nearest: next === 'led' ? undefined : false })}
          />
        }
      />
      {own ? (
        <Row
          tone="link"
          title={t('backToPattern')}
          onClick={() => onFigures({ lh: undefined, rh: undefined })}
        />
      ) : null}
    </Group>
  )
}
