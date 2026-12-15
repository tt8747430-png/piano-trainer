import { useSearch } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { OWN_NAME_MAX, usePatternBook } from '@/entities/pattern'
import { localText, useLocale } from '@/shared/i18n'
import { nameFrom } from '@/shared/lib'
import { PatternEditor } from './PatternEditor'

const PLAIN = { rh: 'x1', lh: 'r' } as const

export function NewPatternPage() {
  const { t } = useTranslation('practice')
  const locale = useLocale()
  const { from } = useSearch({ from: '/shell/practice/accompaniment/patterns/new' })
  const book = usePatternBook()
  const source = from ? book.get(from) : undefined
  const start = source
    ? {
        name: nameFrom(
          localText(source.name, locale),
          (name) => t('patterns.editor.mine', { name }),
          OWN_NAME_MAX,
        ),
        rh: source.rh,
        lh: source.lh,
      }
    : { name: '', ...PLAIN }
  return <PatternEditor key={from ?? 'plain'} title={t('patterns.editor.newTitle')} start={start} />
}
