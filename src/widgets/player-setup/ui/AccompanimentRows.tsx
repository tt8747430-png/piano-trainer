import { useTranslation } from 'react-i18next'
import { followsInversion, usePatternBook } from '@/entities/pattern'
import { localText, useLocale } from '@/shared/i18n'
import { Dropdown, GroupAction, GroupLink, GroupRow, GroupRows } from '@/shared/ui'
import { useSetup } from './setup-context'
import { SETUP_PAGE_HOOK } from './dom-hooks'

const INVERSIONS = [
  [0, 'root'],
  [1, 'first'],
  [2, 'second'],
  [3, 'third'],
] as const
const VOICINGS = ['led', 'block'] as const

export function AccompanimentRows() {
  const { t } = useTranslation(['player', 'music'])
  const locale = useLocale()
  const book = usePatternBook()
  const { figures, fit, openPage, onFigures } = useSetup()
  const pattern = figures.pattern === 'chart' ? null : book.require(figures.pattern)
  const name = pattern ? localText(pattern.name, locale) : t('fromChart')
  const follows = followsInversion(book, figures, fit.chart)
  const own = figures.lh !== null || figures.rh !== null
  return (
    <GroupRows surface="panel" label={t('player:accompaniment')}>
      <GroupLink
        label={t('pattern')}
        value={own ? t('yourMix', { pattern: name }) : name}
        {...SETUP_PAGE_HOOK.on('pattern')}
        onClick={() => openPage('pattern')}
      />
      <GroupRow label={t('music:position.first')}>
        <Dropdown
          quiet
          align="end"
          disabled={!follows}
          label={t('music:position.first')}
          value={figures.inversion ?? 0}
          options={INVERSIONS.map(([value, name]) => ({
            value,
            label: t(`music:inversionName.${name}`),
          }))}
          onChange={(next) => onFigures({ inversion: next === 0 ? undefined : next })}
        />
      </GroupRow>
      <GroupRow label={t('music:position.voicing.label')}>
        <Dropdown
          quiet
          align="end"
          label={t('music:position.voicing.label')}
          value={figures.nearest ? 'led' : 'block'}
          options={VOICINGS.map((each) => ({
            value: each,
            label: t(`music:position.voicing.${each}`),
          }))}
          onChange={(next) => onFigures({ nearest: next === 'led' ? undefined : false })}
        />
      </GroupRow>
      {own ? (
        <GroupAction
          label={t('backToPattern')}
          onClick={() => onFigures({ lh: undefined, rh: undefined })}
        />
      ) : null}
    </GroupRows>
  )
}
