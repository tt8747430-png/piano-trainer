import { useLocale } from '@piano/ui/lib'
import { useSearch } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { PATTERN_NAME_MAX, usePatternEditing, usePatternsRepository } from '@/entities/pattern'
import { localText } from '@/shared/i18n'
import { nameFrom } from '@/shared/lib'
import { PatternEditor } from './PatternEditor'

const PLAIN = { rh: 'x1', lh: 'r' } as const

export function NewPatternPage() {
  const { t } = useTranslation(['practice', 'common'])
  const locale = useLocale()
  const { from } = useSearch({ from: '/shell/practice/accompaniment/patterns/new' })
  const patterns = usePatternsRepository()
  const source = from === undefined ? undefined : patterns.item(from)
  const own = usePatternEditing(from ?? '') !== undefined
  const start = source
    ? {
        name: nameFrom(
          localText(source.name, locale),
          (name) => t(own ? 'common:item.copyName' : 'practice:patterns.editor.copyName', { name }),
          PATTERN_NAME_MAX,
        ),
        rh: source.rh,
        lh: source.lh,
      }
    : { name: '', ...PLAIN }
  return (
    <PatternEditor
      key={from ?? 'plain'}
      title={t('practice:patterns.editor.newTitle')}
      start={start}
    />
  )
}
