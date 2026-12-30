import { Picker, Row } from '@piano/ui'
import { useLocale } from '@piano/ui/lib'
import { useTranslation } from 'react-i18next'
import { courseShelves } from '@/entities/course'
import { localText } from '@/shared/i18n'

export function ShelfRow({
  shelf,
  onChange,
}: {
  shelf: string | undefined
  onChange: (shelf: string) => void
}) {
  const { t } = useTranslation('learn')
  const locale = useLocale()
  const shelves = courseShelves()
  return (
    <Row
      as="static"
      title={t('edit.course.shelf')}
      control={
        <Picker
          look="quiet"
          className="max-w-full"
          label={t('edit.course.shelf')}
          value={shelf ?? shelves[0]?.key ?? ''}
          options={shelves.map(({ key, name }) => ({ value: key, label: localText(name, locale) }))}
          onChange={onChange}
        />
      }
    />
  )
}
