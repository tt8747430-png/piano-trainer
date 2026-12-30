import { useLocale } from '@piano/ui/lib'
import { useTranslation } from 'react-i18next'
import { usePatternsRepository, requirePattern } from '@/entities/pattern'
import { localText } from '@/shared/i18n'
import { Group, Row } from '@piano/ui'
import { InversionField } from './InversionField'
import { useSetup } from './setup-context'
import { SETUP_PAGE_HOOK } from './dom-hooks'

export function AccompanimentRows() {
  const { t } = useTranslation(['player', 'music'])
  const locale = useLocale()
  const patterns = usePatternsRepository()
  const { figures, openPage, onFigures } = useSetup()
  const pattern = figures.pattern === 'chart' ? null : requirePattern(patterns, figures.pattern)
  const name = pattern ? localText(pattern.name, locale) : t('fromChart')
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
      <InversionField />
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
